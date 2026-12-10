// Pipeline Spot-the-Bug Lab — the fincrime-tech skill: review AML data
// pipelines, SQL, cloud config and AI components and identify the real
// defects among plausible-sounding observations. Scored on precision and
// recall — flagging a non-issue costs marks just like missing a real bug.

export interface PipelineExercise {
  id: string;
  domain: "Python" | "SQL" | "Cloud" | "AI/ML" | "Architecture";
  title: string;
  context: string;
  /** the artifact under review */
  artifact: { label: string; language: string; code: string };
  /** candidate observations — learner ticks the REAL defects */
  observations: { id: string; text: string }[];
  /** ids of observations that are genuine defects */
  defects: string[];
  explain: string;
}

export const PIPELINE_EXERCISES: PipelineExercise[] = [
  {
    id: "pb-01",
    domain: "Python",
    title: "The deduplication that isn't",
    context:
      "A junior engineer's transaction-ingestion script feeds the TM alert engine. Review before it ships to prod.",
    artifact: {
      label: "ingest.py",
      language: "python",
      code: `import pandas as pd

df = pd.read_csv("transactions.csv")
df = df.drop_duplicates()
df["amount"] = df["amount"].astype(float)
df.to_parquet("alert_ready.parquet")

# alert engine reads this file nightly`,
    },
    observations: [
      { id: "a", text: "drop_duplicates() removes whole-row dupes only — the same transaction re-delivered with a different batch_id or ingestion timestamp survives, double-counting alert volume" },
      { id: "b", text: "astype(float) can silently turn malformed amounts into NaN, which downstream SUM() treats as zero — failed conversions should raise, not vanish" },
      { id: "c", text: "No checksum or row-count reconciliation against the source extract — ingestion drift goes undetected" },
      { id: "d", text: "The script lacks a docstring — maintainability issue" },
      { id: "e", text: "Parquet is a poor format choice for a regulated pipeline — CSV is more auditable" },
    ],
    defects: ["a", "b", "c"],
    explain:
      "Real defects: business-key dedup (not row dedup), silent NaN coercion, and no reconciliation. Docstrings and parquet-vs-CSV are style preferences — parquet is actually preferred for analytics. This is the classic 'plausible nitpick vs real defect' distinction examiners test.",
  },
  {
    id: "pb-02",
    domain: "SQL",
    title: "The lookback that leaks",
    context:
      "A TM tuning query computes each customer's trailing-90-day volume. Review the window logic.",
    artifact: {
      label: "volume_lookback.sql",
      language: "sql",
      code: `SELECT customer_id,
       SUM(amount) AS vol_90d
FROM transactions
WHERE txn_date >= CURRENT_DATE - INTERVAL '90 days'
GROUP BY customer_id
HAVING vol_90d > 100000;`,
    },
    observations: [
      { id: "a", text: "CURRENT_DATE is evaluated once per query — correct for batch, but if this runs as a view it silently shifts the window daily (usually acceptable, worth documenting)" },
      { id: "b", text: "No lower bound issue — but NULL amounts: SUM skips them silently; if amount is nullable, the volume is understated without any error" },
      { id: "c", text: "HAVING on an alias works in most dialects but not all — portability nitpick, not a defect here" },
      { id: "d", text: "No partitioning/pruning hint — the query will full-scan a multi-billion-row table nightly; needs a txn_date partition filter pushed to the engine" },
      { id: "e", text: "The threshold 100000 is hardcoded — rule thresholds belong in a config table so tuning doesn't need a deploy" },
    ],
    defects: ["b", "d", "e"],
    explain:
      "Real defects: silent NULL understatement, missing partition pruning at scale, and hardcoded threshold. The CURRENT_DATE point is a documentation note, not a bug — batch semantics are fine. Dialect alias support is a nitpick.",
  },
  {
    id: "pb-03",
    domain: "Cloud",
    title: "The open bucket",
    context:
      "A data lake bucket holds SAR workpapers and KYC documents. Review the access config.",
    artifact: {
      label: "lake-bucket policy",
      language: "json",
      code: `{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Principal": "*",
    "Action": "s3:GetObject",
    "Resource": "arn:aws:s3:::fincrime-lake/*"
  }]
}`,
    },
    observations: [
      { id: "a", text: "Principal '*' with no condition = public read on SAR workpapers and KYC docs — critical exposure, must be scoped to specific roles/VPCE" },
      { id: "b", text: "No encryption specification — bucket may default to unencrypted or SSE-S3 only; regulated data needs SSE-KMS with key policies" },
      { id: "c", text: "Missing bucket policy for s3:PutObject restrictions — anyone could also overwrite workpapers" },
      { id: "d", text: "No versioning mentioned — accidental or malicious overwrite destroys evidence integrity" },
      { id: "e", text: "JSON formatting could be more compact — cosmetic" },
    ],
    defects: ["a", "b", "c", "d"],
    explain:
      "All four are real: public read, encryption ambiguity, unrestricted writes, no versioning. SAR workpapers are legal evidence — integrity and confidentiality both matter. Only the formatting nit is a non-defect.",
  },
  {
    id: "pb-04",
    domain: "Python",
    title: "The SAR drafter that memorizes",
    context:
      "An internal LLM tool drafts SAR narratives from alert data. Review the implementation.",
    artifact: {
      label: "sar_drafter.py",
      language: "python",
      code: `prompt = f"Draft a SAR narrative for {alert.customer}: \
{alert.transactions}"
out = llm.complete(prompt)
sar.text = out
sar.file()  # submits to FinCEN`,
    },
    observations: [
      { id: "a", text: "LLM output is filed to FinCEN with no human review gate — model hallucination becomes a regulatory filing; requires analyst sign-off step" },
      { id: "b", text: "No prompt-injection guard — transaction memos/counterparty names are attacker-influenced text entering the prompt; a crafted counterparty name could manipulate the narrative" },
      { id: "c", text: "No audit log of prompt+output+editor — SAR confidentiality and model-risk documentation both require it" },
      { id: "d", text: "The f-string formatting is hard to read — style" },
      { id: "e", text: "Should use temperature=0 for deterministic output — valid tuning suggestion, minor" },
    ],
    defects: ["a", "b", "c"],
    explain:
      "The three real defects are governance failures: no human-in-the-loop before a legal filing, no injection defense on adversary-controlled input, no audit trail. Temperature tuning is legitimate advice but not a defect.",
  },
  {
    id: "pb-05",
    domain: "SQL",
    title: "The join that fans out",
    context:
      "An investigation query joins transactions to customers to counterparties — row counts explode 40×.",
    artifact: {
      label: "investigation.sql",
      language: "sql",
      code: `SELECT t.*, c.name, cp.name
FROM transactions t
JOIN customers c ON t.customer_id = c.id
JOIN counterparties cp ON t.counterparty_id = cp.id
JOIN accounts a ON t.account_id = a.id
WHERE t.amount > 50000;`,
    },
    observations: [
      { id: "a", text: "JOIN customers + counterparties + accounts all on different keys is fine — but SELECT t.* plus joined columns will produce duplicate logical rows if any join key isn't unique (e.g., counterparties.name non-unique)" },
      { id: "b", text: "No deduplication or DISTINCT — a transaction touching 2 accounts fans out 2×, silently inflating SUMs in the analyst's spreadsheet" },
      { id: "c", text: "Missing index hint on amount — but predicate pushdown usually handles this; minor" },
      { id: "d", text: "cp.name should be aliased — cosmetic" },
      { id: "e", text: "No ORDER BY — results nondeterministic between runs, complicating evidence reproducibility" },
    ],
    defects: ["a", "b", "e"],
    explain:
      "Real defects: fan-out risk from non-unique joins inflating aggregates, and nondeterministic output for evidence work. The index hint is speculative and the alias is cosmetic.",
  },
  {
    id: "pb-06",
    domain: "AI/ML",
    title: "The alert model nobody validated",
    context:
      "A gradient-boosting model scores alerts 0-1 for prioritization. It was trained on last year's dispositions and went live Monday.",
    artifact: {
      label: "model_card.yaml",
      language: "yaml",
      code: `model: alert_priority_gbm_v3
trained_on: dispositions_2024.csv
features: [amount, velocity, new_cp, channel]
threshold: 0.72
deployed: 2025-01-13
validation: none documented
owner: data-science-team`,
    },
    observations: [
      { id: "a", text: "No validation documented — no precision/recall on a held-out set; the 0.72 threshold is unmoored from any measured operating point" },
      { id: "b", text: "Trained on dispositions = learning the OLD rules' biases — if analysts under-filed, the model learns to under-prioritize exactly those patterns (label leakage from human error)" },
      { id: "c", text: "No concept-drift monitoring — typologies evolve monthly; a static model degrades silently" },
      { id: "d", text: "Feature 'velocity' is ambiguous — should be renamed velocity_30d — naming nitpick" },
      { id: "e", text: "Should be a neural network — not a defect, just a preference" },
    ],
    defects: ["a", "b", "c"],
    explain:
      "The governance gaps are the defects: unvalidated deployment, training on biased human labels (the model inherits the program's blind spots), and no drift monitoring. Feature naming and model architecture are preferences.",
  },
  {
    id: "pb-07",
    domain: "Architecture",
    title: "The PII in the logs",
    context:
      "The case-management service logs request payloads 'for debugging'. Review the logging approach.",
    artifact: {
      label: "logging_config.py",
      language: "python",
      code: `logging.basicConfig(level=logging.INFO)
logger.info("request: %s", request.body)
# logs shipped to centralized SIEM, retained 400 days`,
    },
    observations: [
      { id: "a", text: "request.body contains SAR narratives, ID numbers, account data — logging raw bodies writes regulated PII into a 400-day-retention SIEM; needs field-level redaction" },
      { id: "b", text: "400-day retention likely exceeds data-minimization requirements — logs containing PII should have a defined, shorter lifecycle" },
      { id: "c", text: "INFO level on every request body = volume/cost issue — real but secondary" },
      { id: "d", text: "basicConfig is deprecated style — cosmetic" },
      { id: "e", text: "Should log to stderr instead — preference" },
    ],
    defects: ["a", "b"],
    explain:
      "PII in logs is the real defect — SAR narratives and ID numbers in a long-retention SIEM is a confidentiality breach in waiting, plus a data-minimization violation. The volume point is legitimate but minor; style points are noise.",
  },
  {
    id: "pb-08",
    domain: "Python",
    title: "The timezone that files late",
    context:
      "SAR filing deadlines are computed in the transaction-monitoring scheduler. Review the deadline logic.",
    artifact: {
      label: "sar_deadline.py",
      language: "python",
      code: `from datetime import datetime, timedelta

def sar_deadline(alert_ts):
    detected = datetime.fromisoformat(alert_ts)
    return detected + timedelta(days=30)  # FinCEN: 30 days`,
    },
    observations: [
      { id: "a", text: "datetime.fromisoformat on a naive timestamp assumes server-local time — if the server runs UTC but alerts carry exchange-local time, deadlines shift by hours; a 30-day statutory clock cannot absorb timezone drift" },
      { id: "b", text: "No business-day/calendar adjustment — but FinCEN's 30 days is calendar days, so this is actually correct; a red herring" },
      { id: "c", text: "No escalation alert at day 25 — operational gap: filings discovered late have no warning" },
      { id: "d", text: "timedelta(days=30) is correct — calendar days is right for FinCEN" },
      { id: "e", text: "Missing type hints — style" },
    ],
    defects: ["a", "c"],
    explain:
      "Timezone-naive deadline math on a statutory clock is a genuine defect — 30 calendar days leaves zero margin for drift. Missing the day-25 escalation warning is an operational gap. The business-day point is the trap: FinCEN wants calendar days, so 'fixing' it would create violations.",
  },
];
