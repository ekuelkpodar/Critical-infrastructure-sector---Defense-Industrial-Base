import Link from "next/link";
import type { Metadata } from "next";
import { Badge, Callout, Card, CardTitle, EmptyState, SourceList, formatValue } from "@atlas/ui";
import { BarChart, LineChart } from "@/components/charts";
import { PageHeader, crumbsFor } from "@/components/PageHeader";
import { api } from "@/lib/api";
import { COMPONENT_NAMES, getObs, sourceLine, toSeries } from "@/lib/series";

export const metadata: Metadata = { title: "Government Procurement", description: "Department of Defense contract obligations by fiscal year, component, industry and state, from USAspending.gov, with an introduction to how defense acquisition works." };

const DS = "usaspending-dod-contracts";
const COMPONENTS = ["agency:USN", "agency:USA", "agency:USAF", "agency:DLA"];
const PATHWAYS: [string, string][] = [
  ["Urgent capability acquisition", "Fields capabilities to meet urgent operational needs, typically in under two years."],
  ["Middle tier of acquisition", "Rapid prototyping and rapid fielding outside the traditional major-program process."],
  ["Major capability acquisition", "The traditional milestone-based pathway for major weapon systems."],
  ["Software acquisition", "Iterative delivery of software-intensive capabilities using modern development practices."],
  ["Defense business systems", "Business information systems such as finance, logistics and human resources."],
  ["Acquisition of services", "Contracted services, from engineering support to maintenance and facilities."],
];

export default async function Procurement() {
  const [nat, states, reg, ind] = await Promise.all([
    getObs(`dataset=${DS}&region=US&limit=5000`),
    getObs(`dataset=${DS}&level=state&limit=5000`),
    api<any>("/data/registry").catch(() => null),
    api<any>("/industries").catch(() => ({ industries: [] })),
  ]);
  const profiled = new Set<string>(ind.industries.map((i: any) => i.code));
  if (!nat.rows.length) {
    return (
      <div className="space-y-5">
        <PageHeader title="Government Procurement" crumbs={crumbsFor("/procurement")} description="Department of Defense contract obligations from USAspending.gov." />
        <EmptyState title="No procurement data loaded">Run <code>uv run atlas ingest usaspending</code>, review and publish the version, or reseed the database.</EmptyState>
      </div>
    );
  }
  const prov = nat.provenance[DS];
  const src = sourceLine(prov);
  const total = nat.rows.filter((r) => r.entity_key === "sector:defense-industrial-base").sort((a, b) => a.period.localeCompare(b.period));
  const years = total.map((r) => r.period);
  const fy = years.at(-1)!;
  const first = total[0], last = total.at(-1)!;
  const agencies = nat.rows.filter((r) => r.entity_key.startsWith("agency:") && r.period === fy && r.value != null).sort((a, b) => (b.value ?? 0) - (a.value ?? 0)).slice(0, 12);
  const naics = nat.rows.filter((r) => r.entity_key.startsWith("naics:") && r.period === fy && r.value != null).sort((a, b) => (b.value ?? 0) - (a.value ?? 0)).slice(0, 15);
  const st = states.rows.filter((r) => r.period === fy && r.value != null).sort((a, b) => (b.value ?? 0) - (a.value ?? 0));
  const top10 = st.slice(0, 10);
  const top10share = st.length ? top10.reduce((s, r) => s + (r.value ?? 0), 0) / st.reduce((s, r) => s + (r.value ?? 0), 0) : null;
  const ds = reg?.datasets?.find((d: any) => d.slug === DS);

  return (
    <div className="space-y-6">
      <PageHeader title="Government Procurement" crumbs={crumbsFor("/procurement")}
        description="How the Department of Defense buys from the industrial base, and where the money is committed: contract obligations by fiscal year, by DoD component, by industry and by state of performance."
        badges={<><Badge tone="accent">Public statistics</Badge><Badge>FY{years[0]}–FY{fy}</Badge><Badge>USAspending.gov · retrieved {prov?.version.retrieved_at}</Badge></>} />

      <Callout title="What an obligation is — and is not">
        An obligation is a legally binding commitment of funds made when a contract or order is signed or modified, net of any deobligations. It is not a payment (outlay), not contractor revenue and not a measure of production. DoD publishes contract actions with a 90-day delay, so the most recent fiscal year is added only once it is complete.
      </Callout>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Headline figures">
        {[
          [`All DoD contract obligations, FY${fy}`, formatValue(last.value, "USD"), "As reported by USAspending.gov"],
          [`Change since FY${first.period}, nominal dollars`, first.value && last.value ? `${last.value >= first.value ? "+" : ""}${(((last.value - first.value) / first.value) * 100).toFixed(1)}%` : "—", "Computed by the Atlas; not adjusted for inflation"],
          [`Largest contracting component, FY${fy}`, agencies[0] ? `${agencies[0].entity_label}` : "—", agencies[0] ? `${formatValue(agencies[0].value, "USD")} obligated` : ""],
          [`Share performed in the top 10 states, FY${fy}`, top10share != null ? `${(top10share * 100).toFixed(0)}%` : "—", "Computed by the Atlas from state totals (50 states and DC)"],
        ].map(([l, v, n]) => (
          <Card key={l as string}><p className="text-xs text-muted">{l}</p><p className="num mt-1 text-xl font-semibold">{v}</p><p className="mt-1 text-xs text-muted">{n}</p></Card>
        ))}
      </section>

      <div className="grid gap-5 xl:grid-cols-2">
        <Card>
          <CardTitle sub="Contract obligations by the Department of Defense, nominal dollars (not adjusted for inflation)">DoD contract obligations by fiscal year</CardTitle>
          <BarChart title="DoD contract obligations by fiscal year" unit="USD" categories={years.map((y) => `FY${y}`)} series={[{ name: "Obligations", data: total.map((r) => r.value) }]} source={src} />
        </Card>
        <Card>
          <CardTitle sub="The four largest contracting components">Obligations by military department and DLA</CardTitle>
          <LineChart title="DoD contract obligations by component" unit="USD" zeroBased series={toSeries(nat.rows.filter((r) => COMPONENTS.includes(r.entity_key)), "entity_key", COMPONENT_NAMES, COMPONENTS)} source={src} />
        </Card>
        <Card>
          <CardTitle sub={`Awarding sub-agency, FY${fy}. The Department of the Air Force includes the Space Force.`}>Who obligates the money</CardTitle>
          <BarChart title={`DoD contract obligations by component, FY${fy}`} unit="USD" horizontal labels categories={agencies.map((r) => r.entity_label ?? r.entity_key)} series={[{ name: `FY${fy}`, data: agencies.map((r) => r.value) }]} source={src} />
        </Card>
        <Card>
          <CardTitle sub={`Top industries by NAICS code on the award, FY${fy}. Select a bar to open the industry where the Atlas profiles it.`}>What DoD buys, by industry</CardTitle>
          <BarChart title={`DoD contract obligations by NAICS industry, FY${fy}`} unit="USD" horizontal labels categories={naics.map((r) => `${r.entity_key.split(":")[1]} ${r.entity_label}`.slice(0, 70))}
            series={[{ name: `FY${fy}`, data: naics.map((r) => r.value) }]} links={naics.map((r) => (profiled.has(r.entity_key.split(":")[1]) ? `/industries/${r.entity_key.split(":")[1]}` : null))} source={src} />
          <p className="mt-2 text-xs text-muted">Services (engineering, R&amp;D, health care, construction) appear alongside manufacturing because DoD buys all of them. Bars for industries the Atlas profiles open the industry page.</p>
        </Card>
        <Card>
          <CardTitle sub={`State of principal place of performance, FY${fy}`} action={<Link className="link text-sm" href={`/atlas?metric=dod-contract-obligations&period=${fy}`}>Open on the map</Link>}>Where the work is performed</CardTitle>
          <BarChart title={`DoD contract obligations by state of performance, top 10, FY${fy}`} unit="USD" horizontal labels categories={top10.map((r) => r.region_name)} series={[{ name: `FY${fy}`, data: top10.map((r) => r.value) }]} source={src} />
          <p className="mt-2 text-xs text-muted">Place of performance is where the prime contractor reports the work is principally done; subcontracted work elsewhere is not visible here.</p>
        </Card>
        <Card>
          <CardTitle sub="The six pathways of the DoD Adaptive Acquisition Framework (DoD Instruction 5000.02)">How DoD acquires capability</CardTitle>
          <ul className="space-y-2 text-sm">{PATHWAYS.map(([t, d]) => <li key={t}><span className="font-medium">{t}.</span> <span className="text-muted">{d}</span></li>)}</ul>
          <p className="mt-3 text-sm"><Link className="link" href="/academy/defense-acquisition-basics">Course: Defense acquisition basics</Link> · <Link className="link" href="/academy/reading-procurement-data">Course: Reading procurement data</Link></p>
        </Card>
      </div>

      <Card>
        <CardTitle sub="Every figure on this page">Dataset and limitations</CardTitle>
        <dl className="grid gap-3 text-sm md:grid-cols-2">
          <div><dt className="font-medium">Methodology</dt><dd className="text-muted">{prov?.dataset.methodology}</dd></div>
          <div><dt className="font-medium">Limitations</dt><dd className="text-muted">{prov?.dataset.limitations}</dd></div>
          <div><dt className="font-medium">Coverage</dt><dd className="text-muted">{prov?.dataset.coverage}</dd></div>
          <div><dt className="font-medium">Version</dt><dd className="text-muted">{prov?.version.label}{ds?.versions ? ` · ${ds.versions.length} version(s) on record` : ""} · <Link className="link" href={`/statistics?metric=dod-contract-obligations`}>explore and export as CSV</Link></dd></div>
        </dl>
        <div className="mt-4"><SourceList sources={[{ slug: "usaspending", name: prov?.source.name, publisher: prov?.source.publisher, url: prov?.source.url, license: prov?.source.license }]} /></div>
      </Card>
    </div>
  );
}
