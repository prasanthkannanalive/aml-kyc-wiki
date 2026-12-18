import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CERT_MOCKS, getCertMock } from "@/lib/cert-mocks";
import { getSessionUser } from "@/lib/auth";
import { AUDIT_OPEN_ACCESS } from "@/components/ProGate";
import CertMockRunner from "@/components/CertMockRunner";
import ProCheckout from "@/components/ProCheckout";
import MockPassCheckout from "@/components/MockPassCheckout";
import { jsonLdScript } from "@/lib/jsonld";
import { isFuture } from "@/lib/time";

export function generateStaticParams() {
  return CERT_MOCKS.map((m) => ({ id: m.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const mock = getCertMock(id);
  if (!mock) return {};
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://amlkyc.wiki";
  return {
    title:
      mock.seoTitle ??
      (mock.cert.endsWith("Mock")
        ? mock.cert
        : `${mock.cert} Practice Test`),
    description:
      mock.seoDesc ??
      `Full-length ${mock.format.toLowerCase()} practice mock with explanations.`,
    alternates: { canonical: `${siteUrl}/cert-mocks/${mock.id}` },
  };
}

export default async function CertMockPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const mock = getCertMock(id);
  if (!mock) notFound();

  const user = await getSessionUser();
  const mockAccess =
    AUDIT_OPEN_ACCESS ||
    user?.plan === "pro" ||
    user?.plan === "team" ||
    (user?.mockUntil != null && isFuture(user.mockUntil));
  const gated = mock.pro === true && !mockAccess;

  return (
    <div className="mx-auto max-w-4xl px-6 py-16">
      <Link
        href="/cert-mocks"
        className="font-mono text-xs text-muted transition-colors hover:text-ink"
      >
        ← All certification mocks
      </Link>
      <p className="mt-4 font-mono text-xs font-semibold uppercase tracking-widest text-emerald-400">
        {mock.body}
      </p>
      <h1 className="mt-1 text-2xl font-bold text-ink sm:text-3xl">{mock.cert}</h1>
      <p className="mt-2 text-sm text-muted">
        {mock.format} · Fee: {mock.fee} · {mock.questions.length} questions
      </p>
      <p className="mt-1 text-xs text-faint">
        Practice simulation only — completing this mock does not issue the
        certification. AML/KYC Wiki is not affiliated with the certification
        body.
      </p>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdScript({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: [
              {
                "@type": "Question",
                name: `What is the ${mock.cert} exam format?`,
                acceptedAnswer: {
                  "@type": "Answer",
                  text: `${mock.format}. This practice mock contains ${mock.questions.length} questions.`,
                },
              },
              {
                "@type": "Question",
                name: `How much does the ${mock.cert} certification cost?`,
                acceptedAnswer: { "@type": "Answer", text: mock.fee },
              },
              {
                "@type": "Question",
                name: `Does this ${mock.cert} mock give explanations?`,
                acceptedAnswer: {
                  "@type": "Answer",
                  text: "Yes — every question includes a per-option explanation on review, covering why the correct answer is right and why each distractor is wrong.",
                },
              },
              {
                "@type": "Question",
                name: "Does completing this mock issue the certification?",
                acceptedAnswer: {
                  "@type": "Answer",
                  text: "No. This is a practice simulation only — the credential is issued by the certification body after their own examination.",
                },
              },
            ],
          }),
        }}
      />

      {gated ? (
        <div className="mt-8 rounded-2xl border border-emerald-400/30 bg-emerald-400/5 p-6 sm:p-8">
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-400">
            Pro feature
          </p>
          <h2 className="mt-1 text-lg font-bold text-ink">
            This certification mock is part of Pro
          </h2>
          <p className="mt-2 text-sm leading-6 text-muted">
            {user
              ? "Unlock this certification mock with the ₹299 Mock Pass (all mocks, 30 days) or go Pro for every simulation, lab and tool."
              : "Sign in to unlock — the ₹299 Mock Pass opens all certification mocks for 30 days, or go Pro for everything."}
          </p>
          <MockPassCheckout />
          <div className="mt-5">
            <ProCheckout />
          </div>
          {!user && (
            <p className="mt-4 text-xs text-muted">
              <Link href="/signup" className="text-emerald-400 hover:underline">
                Create a free account
              </Link>{" "}
              first if you don&apos;t have one.
            </p>
          )}
        </div>
      ) : (
        <div className="mt-8">
          <CertMockRunner mock={mock} />
        </div>
      )}
    </div>
  );
}
