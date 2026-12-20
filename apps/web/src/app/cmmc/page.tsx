import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { Badge, Callout, Card, CardTitle, buttonClass } from "@atlas/ui";
import { BarChart } from "@/components/charts";
import { LinkCard, getList } from "@/components/content";
import { PageHeader, crumbsFor } from "@/components/PageHeader";

export const metadata: Metadata = { title: "CMMC Education Center", description: "Learn the Cybersecurity Maturity Model Certification program: the three levels, the phase-in schedule, the fourteen NIST SP 800-171 families, assessments, POA&Ms and SPRS - with official citations." };

const VERIFIED = "2026-12-19";
const LEVELS = [
  { level: "Level 1", info: "Federal Contract Information (FCI)", req: "The 15 basic safeguarding requirements of FAR 52.204-21", how: "Annual self-assessment and affirmation by a senior official", poam: "Not permitted", href: "/cmmc/cmmc-level-1" },
  { level: "Level 2", info: "Controlled Unclassified Information (CUI)", req: "The 110 security requirements of NIST SP 800-171 Rev. 2", how: "Self-assessment or certification assessment by an authorized C3PAO, as the contract specifies; every three years, with annual affirmation", poam: "Limited, closed within 180 days", href: "/cmmc/cmmc-level-2" },
  { level: "Level 3", info: "CUI in the highest-priority programs", req: "Level 2 plus selected enhanced requirements from NIST SP 800-172", how: "Government assessment by DCMA DIBCAC, after a Level 2 C3PAO certification; every three years, with annual affirmation", poam: "Limited, closed within 180 days", href: "/cmmc/cmmc-level-3" },
];
const PHASES = [
  { n: 1, start: "2025-11-10", text: "Begins on the effective date of the DFARS rule. Solicitations mainly require Level 1 or Level 2 self-assessments." },
  { n: 2, start: "2026-11-10", text: "One year later. Level 2 certification assessments by C3PAOs are added where applicable." },
  { n: 3, start: "2027-11-10", text: "Two years after Phase 1. Level 3 certification assessments are added where applicable." },
  { n: 4, start: "2028-11-10", text: "Three years after Phase 1. Full implementation: requirements included in all applicable solicitations and contracts." },
];

export default async function Cmmc() {
  const list = await getList("guidance_topics", "?module=cmmc");
  const families = list.items.filter((i: any) => i.family_id).sort((a: any, b: any) => Number(a.family_id.split(".")[1]) - Number(b.family_id.split(".")[1]));
  const topics = list.items.filter((i: any) => !i.family_id);
  const total = families.reduce((s: number, f: any) => s + (f.requirements_rev2 ?? 0), 0);
  const today = new Date().toISOString().slice(0, 10);
  const current = [...PHASES].reverse().find((p) => p.start <= today);
  return (
    <div className="space-y-6">
      <PageHeader title="CMMC Education Center" crumbs={crumbsFor("/cmmc")}
        description="The Cybersecurity Maturity Model Certification (CMMC) program verifies that defense contractors protect Federal Contract Information and Controlled Unclassified Information. Learn how it works, what each level asks for and how to prepare — in plain language, with the official citations."
        badges={<><Badge tone="accent">32 CFR Part 170</Badge><Badge>DFARS 252.204-7021</Badge><Badge tone="positive">Dates verified {VERIFIED} against the Federal Register</Badge></>} />
      <Callout tone="caution" title="Education, not compliance advice">
        This center summarises public rules; it does not reproduce NIST or DoD text and is not an assessment, a score or a certification. Which level applies is set by each contract. Confirm requirements with your contracting officer, the official text and, where needed, counsel or an authorized assessor.
      </Callout>

      <section aria-labelledby="levels">
        <h2 id="levels" className="mb-2 text-lg font-semibold">The three levels</h2>
        <div className="grid gap-3 lg:grid-cols-3">
          {LEVELS.map((l) => (
            <Card key={l.level} className="flex flex-col">
              <h3 className="text-base font-semibold">{l.level}</h3>
              <p className="text-sm text-muted">{l.info}</p>
              <dl className="mt-3 space-y-2 text-sm">
                <div><dt className="text-xs font-semibold uppercase tracking-wide text-muted">Requirements</dt><dd>{l.req}</dd></div>
                <div><dt className="text-xs font-semibold uppercase tracking-wide text-muted">Assessment</dt><dd>{l.how}</dd></div>
                <div><dt className="text-xs font-semibold uppercase tracking-wide text-muted">Plans of action (POA&amp;M)</dt><dd>{l.poam}</dd></div>
              </dl>
              <Link href={l.href} className="link mt-auto pt-3 text-sm">Learn about {l.level}</Link>
            </Card>
          ))}
        </div>
      </section>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Card>
          <CardTitle sub="32 CFR 170.3(e). Phase 1 started on the effective date of the DFARS rule (90 FR 43560).">Phased implementation</CardTitle>
          <ol className="space-y-3 border-l border-line pl-4">
            {PHASES.map((p) => (
              <li key={p.n}>
                <p className="font-medium">Phase {p.n} <span className="ml-1 font-normal text-muted">from {p.start}</span>{current?.n === p.n && <Badge tone="accent" className="ml-2">Current phase</Badge>}</p>
                <p className="text-sm text-muted">{p.text}</p>
              </li>
            ))}
          </ol>
          <p className="mt-3 text-xs text-muted">Phase start dates are computed from the rule's offsets; the current phase is worked out from today's date. <Link className="link" href="/cmmc/cmmc-phase-in">Phase-in details</Link></p>
        </Card>
        <Card>
          <CardTitle sub={`Number of security requirements per family in NIST SP 800-171 Rev. 2 (${total} in total). Select a bar to open the family.`}>Level 2 requirements by family</CardTitle>
          {families.length ? (
            <BarChart title="NIST SP 800-171 Rev. 2 requirements per family" unit="requirements" horizontal labels height={460}
              categories={families.map((f: any) => `${f.family_id} ${f.name.replace(/^Family: /, "")}`)} series={[{ name: "Requirements", data: families.map((f: any) => f.requirements_rev2 ?? null) }]}
              links={families.map((f: any) => f.route)} source="NIST SP 800-171 Rev. 2 (counts of requirements per family)" />
          ) : <p className="text-sm text-muted">No family records are loaded.</p>}
        </Card>
      </div>

      <section aria-labelledby="topics">
        <h2 id="topics" className="mb-2 text-lg font-semibold">How the program works</h2>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {topics.map((t: any) => <LinkCard key={t.slug} href={t.route} title={t.name} meta={t.category ? <Badge>{t.category}</Badge> : undefined}>{t.summary}</LinkCard>)}
        </div>
      </section>

      <section aria-labelledby="families">
        <h2 id="families" className="mb-2 text-lg font-semibold">The fourteen NIST SP 800-171 families</h2>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {families.map((f: any) => <LinkCard key={f.slug} href={f.route} title={`${f.family_id} ${f.name.replace(/^Family: /, "")}`} meta={<><Badge>{f.family_abbrev}</Badge>{f.requirements_rev2 != null && <Badge>{f.requirements_rev2} requirements</Badge>}</>}>{f.summary}</LinkCard>)}
        </div>
      </section>

      <Card className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold">Check your readiness privately</h2>
          <p className="text-sm text-muted">A voluntary, educational self-assessment across the fourteen families plus scoping and supply chain. Stored only in your browser unless you sign in and save it. It is not an SPRS score.</p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <Link href="/assessment" className={buttonClass("primary", "sm")}>Start the self-assessment<ArrowRight size={13} aria-hidden /></Link>
          <Link href="/academy/cmmc-fundamentals" className={buttonClass("secondary", "sm")}>Take the course</Link>
        </div>
      </Card>
    </div>
  );
}
