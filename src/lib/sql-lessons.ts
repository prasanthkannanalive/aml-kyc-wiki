// Guided SQL lessons in the style of SQLBolt — short lessons made of steps.
// Each step states a goal; the playground validates the learner's query
// against a reference result set (or just requires valid SQL for 'runs').

export interface LessonStep {
  instruction: string;
  hint?: string;
  /** 'result' = output rows must match the reference query;
   *  'runs'   = query must execute and return rows. */
  check: "result" | "runs";
  referenceSql?: string;
}

export interface SqlLesson {
  id: string;
  title: string;
  blurb: string;
  /** which table the lesson works on */
  table: "contacts" | "transactions" | "chain_transactions";
  /** Codecademy-style concept card shown above the checkpoints */
  guide?: { concept: string; syntax: string; example: string };
  steps: LessonStep[];
}

export const SQL_LESSONS: SqlLesson[] = [
  {
    id: "select-intro",
    title: "SELECT Queries Introduction",
    blurb: "The SELECT statement is the workhorse — every AML query starts here.",
    table: "contacts",
    guide: {
      concept:
        "SELECT chooses which columns to return; FROM chooses the table. * means every column. Add DISTINCT right after SELECT to drop duplicate values — SELECT DISTINCT role returns each job role once.",
      syntax:
        "SELECT column1, column2 FROM table_name;\nSELECT DISTINCT column FROM table_name;",
      example:
        "SELECT name, email FROM contacts; — the contact list for a portfolio review. SELECT DISTINCT role FROM contacts; — each role once, no repeats.",
    },
    steps: [
      {
        instruction:
          "Select every column and every row from the contacts table.",
        hint: "SELECT * FROM contacts",
        check: "result",
        referenceSql: "SELECT * FROM contacts",
      },
      {
        instruction:
          "Now select only two columns — each contact's name and email address.",
        hint: "List the column names after SELECT, separated by commas.",
        check: "result",
        referenceSql: "SELECT name, email FROM contacts",
      },
      {
        instruction:
          "Show each distinct job role in the table — no duplicates.",
        hint: "DISTINCT removes repeated values.",
        check: "result",
        referenceSql: "SELECT DISTINCT role FROM contacts",
      },
    ],
  },
  {
    id: "filter-sort",
    title: "Filtering & Sorting",
    blurb: "WHERE narrows rows; ORDER BY ranks them. The bread and butter of alert review.",
    table: "contacts",
    guide: {
      concept:
        "WHERE keeps only rows matching a condition; ORDER BY sorts the result. Together they turn a raw table into a ranked worklist.",
      syntax:
        "SELECT cols FROM table WHERE condition ORDER BY column [ASC|DESC];",
      example:
        "SELECT name, country FROM contacts WHERE role = 'Analyst' ORDER BY name;",
    },
    steps: [
      {
        instruction:
          "Show only the contacts whose role is 'Analyst'.",
        hint: "WHERE role = 'Analyst' — text values need quotes.",
        check: "result",
        referenceSql: "SELECT * FROM contacts WHERE role = 'Analyst'",
      },
      {
        instruction:
          "List every contact's name and country, sorted alphabetically by name.",
        hint: "ORDER BY name sorts ascending A→Z by default.",
        check: "result",
        referenceSql: "SELECT name, country FROM contacts ORDER BY name",
      },
      {
        instruction:
          "Find contacts based in Germany or France.",
        hint: "IN (...) matches any value in the list.",
        check: "result",
        referenceSql:
          "SELECT * FROM contacts WHERE country IN ('Germany', 'France')",
      },
    ],
  },
  {
    id: "first-aggregates",
    title: "First Aggregates on the Ledger",
    blurb: "COUNT and SUM turn rows into the numbers an MLRO actually asks for.",
    table: "transactions",
    guide: {
      concept:
        "Aggregates collapse many rows into one number — COUNT counts rows, SUM totals amounts. GROUP BY decides the buckets.",
      syntax:
        "SELECT customer, SUM(amount) FROM transactions GROUP BY customer;",
      example:
        "Total volume per customer — the first question every TM analyst asks.",
    },
    steps: [
      {
        instruction:
          "Count how many transactions are in the ledger.",
        hint: "COUNT(*) counts rows; alias it for a readable column name.",
        check: "result",
        referenceSql: "SELECT COUNT(*) AS total FROM transactions",
      },
      {
        instruction:
          "What is the total deposit volume across all customers?",
        hint: "SUM(amount) with a WHERE type = 'deposit' filter.",
        check: "result",
        referenceSql:
          "SELECT SUM(amount) AS total_deposits FROM transactions WHERE type = 'deposit'",
      },
      {
        instruction:
          "How many transactions does each customer have? Show customer and count, busiest customer first.",
        hint: "GROUP BY customer, then ORDER BY the count DESC.",
        check: "result",
        referenceSql:
          "SELECT customer, COUNT(*) AS txns FROM transactions GROUP BY customer ORDER BY txns DESC",
      },
    ],
  },
  {
    id: "onchain-basics",
    title: "Querying the Chain",
    blurb: "The same SQL patterns, now against Dune-style on-chain tables.",
    table: "chain_transactions",
    guide: {
      concept:
        "On-chain tables record token transfers between addresses — no customer names, just wallets, values and timestamps.",
      syntax:
        "SELECT from_address, to_address, value FROM chain_transactions;",
      example:
        "Every transfer in and out of a subject wallet — the raw material of a blockchain investigation.",
    },
    steps: [
      {
        instruction:
          "Count transactions per blockchain — which chain is busiest?",
        hint: "GROUP BY chain, COUNT(*), ORDER BY count DESC.",
        check: "result",
        referenceSql:
          "SELECT chain, COUNT(*) AS txns FROM chain_transactions GROUP BY chain ORDER BY txns DESC",
      },
      {
        instruction:
          "Find the single largest ETH transfer in the dataset.",
        hint: "ORDER BY value DESC LIMIT 1.",
        check: "result",
        referenceSql:
          "SELECT block_time, from_address, to_address, value FROM chain_transactions WHERE token = 'ETH' ORDER BY value DESC LIMIT 1",
      },
      {
        instruction:
          "List every USDC transfer — who moved stablecoins?",
        hint: "WHERE token = 'USDC'.",
        check: "runs",
      },
    ],
  },
  {
    id: "joins-kyc",
    title: "Joining Money to KYC",
    blurb:
      "Transactions hold amounts; the customers table holds risk tiers. JOIN is how an analyst connects money to identity.",
    table: "transactions",
    guide: {
      concept:
        "JOIN links two tables on a shared key — here transactions.customer = customers.name — so money gets a risk tier.",
      syntax:
        "SELECT t.amount, c.kyc_tier FROM transactions t JOIN customers c ON t.customer = c.name;",
      example:
        "High-risk-tier customers moving the most money — EDD review candidates.",
    },
    steps: [
      {
        instruction:
          "Look at the customers reference table — every client's KYC risk tier and country.",
        hint: "SELECT * FROM customers",
        check: "result",
        referenceSql: "SELECT * FROM customers",
      },
      {
        instruction:
          "Join transactions to customers on customer = name, and show each transaction's risk tier alongside the amount.",
        hint: "FROM transactions t JOIN customers c ON t.customer = c.name — pick t.amount and c.kyc_tier.",
        check: "result",
        referenceSql:
          "SELECT t.customer, c.kyc_tier, t.amount FROM transactions t JOIN customers c ON t.customer = c.name",
      },
      {
        instruction:
          "Count transactions per KYC risk tier — which tier generates the most activity?",
        hint: "GROUP BY c.kyc_tier, COUNT(*), ORDER BY count DESC.",
        check: "result",
        referenceSql:
          "SELECT c.kyc_tier, COUNT(*) AS txns FROM transactions t JOIN customers c ON t.customer = c.name GROUP BY c.kyc_tier ORDER BY txns DESC",
      },
    ],
  },
  {
    id: "window-velocity",
    title: "Window Functions for Velocity",
    blurb:
      "ROW_NUMBER, RANK and LAG see patterns GROUP BY can't — ranks, streaks and running totals per customer.",
    table: "transactions",
    guide: {
      concept:
        "Window functions compute values across rows without collapsing them — RANK, LAG and running SUMs expose velocity patterns.",
      syntax:
        "SUM(amount) OVER (PARTITION BY customer ORDER BY ts)",
      example:
        "Each customer's running total over time — a sudden jump flags structuring or fraud.",
    },
    steps: [
      {
        instruction:
          "Rank every transaction by amount — which single transaction is the largest? Use RANK() OVER (ORDER BY amount DESC).",
        hint: "SELECT id, amount, RANK() OVER (ORDER BY amount DESC) AS rnk FROM transactions",
        check: "result",
        referenceSql:
          "SELECT id, amount, RANK() OVER (ORDER BY amount DESC) AS rnk FROM transactions",
      },
      {
        instruction:
          "For each customer, show every transaction next to the customer's PREVIOUS transaction amount — LAG(amount) OVER (PARTITION BY customer ORDER BY ts).",
        hint: "SELECT customer, ts, amount, LAG(amount) OVER (PARTITION BY customer ORDER BY ts) AS prev_amt FROM transactions",
        check: "result",
        referenceSql:
          "SELECT customer, ts, amount, LAG(amount) OVER (PARTITION BY customer ORDER BY ts) AS prev_amt FROM transactions",
      },
      {
        instruction:
          "Build each customer's running total of transaction volume over time — SUM(amount) OVER (PARTITION BY customer ORDER BY ts).",
        hint: "Add SUM(amount) OVER (...) AS running_total to the same partition.",
        check: "result",
        referenceSql:
          "SELECT customer, ts, amount, SUM(amount) OVER (PARTITION BY customer ORDER BY ts) AS running_total FROM transactions",
      },
    ],
  },
  {
    id: "onchain-dune-sql",
    title: "Real On-Chain SQL (Dune Dialect)",
    blurb:
      "On Dune your tables are tokens.transfers with block_date, block_time and from/to columns — same SQL, different names. Learn the dialect before your first real query.",
    table: "chain_transactions",
    guide: {
      concept:
        "DuneSQL is standard SQL over decoded chain tables — same SELECT and GROUP BY, but tables like tokens.transfers and columns like block_date.",
      syntax:
        "SELECT date(block_time) AS day, COUNT(*) FROM chain_transactions GROUP BY day;",
      example:
        "On Dune this reads tokens.transfers — here the same pattern runs on chain_transactions.",
    },
    steps: [
      {
        instruction:
          "In Dune the decoded transfers table is tokens.transfers; here it's chain_transactions. Sanity-check the shape: show the 5 most recent transfers with time, sender, receiver, value and token.",
        hint: "ORDER BY block_time DESC LIMIT 5 — block_time is the on-chain timestamp.",
        check: "result",
        referenceSql:
          "SELECT block_time, from_address, to_address, value, token FROM chain_transactions ORDER BY block_time DESC LIMIT 5",
      },
      {
        instruction:
          "Dune analysts bucket by block_date rather than raw timestamps. Show the transfer count for each day, oldest day first.",
        hint: "date(block_time) truncates the timestamp to a day; GROUP BY that, ORDER BY the day.",
        check: "result",
        referenceSql:
          "SELECT date(block_time) AS day, COUNT(*) AS txns FROM chain_transactions GROUP BY day ORDER BY day",
      },
      {
        instruction:
          "Value bands work identically on-chain — structuring detection scans for them. List every ETH transfer between 0.5 and 2.0, oldest first.",
        hint: "WHERE token = 'ETH' AND value BETWEEN 0.5 AND 2.0 ORDER BY block_time.",
        check: "result",
        referenceSql:
          "SELECT block_time, from_address, to_address, value FROM chain_transactions WHERE token = 'ETH' AND value BETWEEN 0.5 AND 2.0 ORDER BY block_time",
      },
      {
        instruction:
          "Free exploration — write the query you'd actually run on Dune: rank addresses by total USDC received. Any valid query that returns rows counts.",
        hint: "On Dune you'd write SELECT \"to\" ... — here the columns are to_address/value. GROUP BY to_address, SUM(value), ORDER BY total DESC.",
        check: "runs",
      },
    ],
  },
  {
    id: "cte-monitoring",
    title: "CTEs — Real Monitoring Query Patterns",
    blurb:
      "WITH clauses are how production TM queries are structured — build the filtered set once, name it, then analyze it like a table.",
    table: "transactions",
    guide: {
      concept:
        "A CTE (WITH … AS) names an intermediate result so complex detection queries read top-down like a case file.",
      syntax:
        "WITH band AS (SELECT * FROM t WHERE amount < 10000) SELECT customer, COUNT(*) FROM band GROUP BY customer;",
      example:
        "Filter suspicious deposits once, then aggregate — the shape of every production monitoring query.",
    },
    steps: [
      {
        instruction:
          "Write a CTE named daily that counts transactions per calendar day, then select everything from it, oldest day first.",
        hint: "WITH daily AS (SELECT date(ts) AS day, COUNT(*) AS txns FROM transactions GROUP BY day) SELECT * FROM daily ORDER BY day",
        check: "result",
        referenceSql:
          "WITH daily AS (SELECT date(ts) AS day, COUNT(*) AS txns FROM transactions GROUP BY day) SELECT * FROM daily ORDER BY day",
      },
      {
        instruction:
          "CTEs make detection queries readable: build a band CTE of deposits under $10,000, then count hits per customer from it — customers with 3 or more, alphabetical by customer.",
        hint: "WITH band AS (SELECT * FROM transactions WHERE type = 'deposit' AND amount < 10000) SELECT customer, COUNT(*) AS hits FROM band GROUP BY customer HAVING hits >= 3 ORDER BY customer",
        check: "result",
        referenceSql:
          "WITH band AS (SELECT * FROM transactions WHERE type = 'deposit' AND amount < 10000) SELECT customer, COUNT(*) AS hits FROM band GROUP BY customer HAVING hits >= 3 ORDER BY customer",
      },
      {
        instruction:
          "Free exploration — chain two CTEs: one filters a suspicious pattern, the next aggregates it into a report. Any valid query that returns rows counts.",
        hint: "Try WITH flagged AS (...) SELECT ... FROM flagged GROUP BY ... — the second CTE can even read the first.",
        check: "runs",
      },
    ],
  },
];

/** Tiny contacts table for the intro lessons (SQLBolt-style). */
export const CONTACTS = [
  { id: 1, name: "Aisha Khan", email: "aisha@firm.com", role: "Analyst", country: "India" },
  { id: 2, name: "Ben Ortiz", email: "ben@firm.com", role: "Manager", country: "Mexico" },
  { id: 3, name: "Chen Wei", email: "chen@firm.com", role: "Analyst", country: "China" },
  { id: 4, name: "Dana Kim", email: "dana@firm.com", role: "Director", country: "South Korea" },
  { id: 5, name: "Eli Novak", email: "eli@firm.com", role: "Analyst", country: "Czechia" },
  { id: 6, name: "Fatima Noor", email: "fatima@firm.com", role: "Manager", country: "Pakistan" },
  { id: 7, name: "George Silva", email: "george@firm.com", role: "Analyst", country: "Brazil" },
  { id: 8, name: "Hana Sato", email: "hana@firm.com", role: "Director", country: "Japan" },
  { id: 9, name: "Ivan Petrov", email: "ivan@firm.com", role: "Analyst", country: "Bulgaria" },
  { id: 10, name: "Julia Weber", email: "julia@firm.com", role: "Manager", country: "Germany" },
  { id: 11, name: "Kwame Mensah", email: "kwame@firm.com", role: "Analyst", country: "Ghana" },
  { id: 12, name: "Lena Fischer", email: "lena@firm.com", role: "Director", country: "Germany" },
  { id: 13, name: "Marco Rossi", email: "marco@firm.com", role: "Analyst", country: "Italy" },
  { id: 14, name: "Nadia Hassan", email: "nadia@firm.com", role: "Manager", country: "Egypt" },
];
