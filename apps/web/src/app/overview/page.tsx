import Link from "next/link";
import type { Metadata } from "next";
import type { Kpi } from "@atlas/types";
import { Badge, Callout, Card, CardTitle, NotAvailableCard, SourceList, StatCard, formatValue } from "@atlas/ui";
import { BarChart, LineChart, TreemapChart } from "@/components/charts";
import { PageHeader, crumbsFor } from "@/components/PageHeader";
import { Tour } from "@/components/Tour";
import { api } from "@/lib/api";
import { COMPONENT_NAMES, getObs, sourceLine, toSeries } from "@/lib/series";

export const metadata: Metadata = { title: "National Overview", description: "Executive dashboard for the U.S. Defense Industrial Base: DoD contract obligations, defense-relevant manufacturing establishments and employment, each with its source and limitations." };

const GROUPS = ["Procurement", "Industry", "Prices"];
const GROUP_TITLES: Record<string, string> = {
  Procurement: "Government procurement (DoD contract obligations)",
  Industry: "Defense-relevant industries (County Business Patterns)",
  Prices: "Producer prices and monthly employment (Bureau of Labor Statistics)",
};
const CBP = "census-cbp-defense-manufacturing";
const USA = "usaspending-dod-contracts";
const SHORT: Record<string, string> = {
  "naics:336411": "Aircraft", "naics:336412": "Aircraft engines", "naics:336413": "Other aircraft parts", "naics:336414": "Guided missiles and space vehicles",
  "naics:336415": "Missile and space propulsion", "naics:336419": "Other missile and space parts", "naics:336611": "Ship building and repairing",
  "naics:336992": "Military armored vehicles", "naics:332992": "Small arms ammunition", "naics:332993": "Ammunition (except small arms)",
  "naics:332994": "Small arms and ordnance", "naics:334511": "Navigation and guidance instruments", "naics:3364": "Aerospace products and parts",
};
const SIX = Object.keys(SHORT).filter((k) => k.length === 12);

export default async function Overview() {
  const [o, nat, emp] = await Promise.all([
    api<{ sector: any; kpis: Kpi[]; not_available: { label: string; reason: string }[]; coverage: any; datasets: any[] }>("/overview"),
    getObs(`dataset=${USA}&region=US&limit=5000`),
    getObs(`dataset=${CBP}&metric=employment&region=US&limit=5000`),
  ]);
  const total = nat.rows.filter((r) => r.entity_key === "sector:defense-industrial-base");
  const comps = ["agency:USN", "agency:USA", "agency:USAF", "agency:DLA"];
  const empYear = emp.rows.reduce((m, r) => (r.period > m ? r.period : m), "");
  const sixLatest = emp.rows.filter((r) => SIX.includes(r.entity_key) && r.period === empYear && r.value != null).sort((a, b) => (b.value ?? 0) - (a.value ?? 0));
  const trendKeys = ["naics:3364", "naics:336611", "naics:336414", "naics:332993", "naics:336992"];
  const cbpSrc = sourceLine(emp.provenance[CBP]);
  const usaSrc = sourceLine(nat.provenance[USA]);

  return (
    <div className="space-y-6">
      <PageHeader title="National Overview" crumbs={crumbsFor("/overview")}
        description={<>The U.S. Defense Industrial Base at a glance. Every figure is a dated observation from a named public source; open <em>Definition and source</em> on any card to see how it was measured and what it does not cover.</>}
        badges={<><Badge tone="accent">Public statistics</Badge><Badge>{o.coverage.observations.toLocaleString()} observations · {o.coverage.first_year}–{o.coverage.last_year}</Badge><Badge>{o.coverage.datasets_loaded} of {o.coverage.datasets_registered} registered datasets loaded</Badge></>} />
      <Tour />

      <Card id="tour-sector">
        <div className="grid gap-4 lg:grid-cols-[1fr_auto]">
          <div>
            <h2 className="text-base font-semibold">What is the Defense Industrial Base Sector?</h2>
            <p className="mt-1 max-w-[80ch] text-[0.95rem]">{o.sector.description}</p>
            <p className="mt-2 text-sm text-muted">Sector Risk Management Agency: {o.sector.srma} · Sector {String(o.sector.number).padStart(2, "0")} of 16</p>
          </div>
          <dl className="grid grid-cols-3 gap-4 self-start text-center lg:w-80">
            {[[o.coverage.industry_categories, "NAICS categories"], [o.coverage.capabilities_profiled, "capability areas"], [o.coverage.controls, "defensive controls"]].map(([v, l]) => (
              <div key={l as string} className="rounded-md bg-surface-2 px-2 py-3"><dd className="num text-xl font-semibold">{v}</dd><dt className="text-xs text-muted">{l}</dt></div>
            ))}
          </dl>
        </div>
      </Card>

      {GROUPS.map((g) => {
        const ks = o.kpis.filter((k) => k.group === g);
        if (!ks.length) return null;
        return (
          <section key={g} aria-labelledby={`g-${g}`} id={g === "Procurement" ? "tour-kpis" : undefined}>
            <h2 id={`g-${g}`} className="mb-2 text-lg font-semibold">{GROUP_TITLES[g]}</h2>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{ks.map((k) => <StatCard key={k.id} kpi={k} />)}</div>
          </section>
        );
      })}

      <Callout tone="caution" title="Different programs, never combined">
        Procurement figures are DoD contract obligations (commitments of funds, by fiscal year). Industry figures are Census counts of private establishments, employees and payroll (by calendar reference year) in industries that also serve commercial customers. BLS figures are monthly: producer price indexes (an index, not dollars) and payroll-survey employment, which is measured differently from Census employment. The Atlas shows each, labelled, and never divides one by another or merges them into one series.
      </Callout>

      <div className="grid gap-5 xl:grid-cols-2" id="tour-charts">
        <Card>
          <CardTitle sub="All Department of Defense contract obligations, nominal dollars" action={<Link className="link text-sm" href="/procurement">Government Procurement</Link>}>DoD contract obligations by fiscal year</CardTitle>
          <BarChart title="DoD contract obligations by fiscal year" unit="USD" categories={total.map((r) => `FY${r.period}`)} series={[{ name: "Obligations", data: total.map((r) => r.value) }]} source={usaSrc} />
        </Card>
        <Card>
          <CardTitle sub="Obligations by the military departments and the Defense Logistics Agency">Who buys</CardTitle>
          <LineChart title="DoD contract obligations by component" unit="USD" zeroBased series={toSeries(nat.rows.filter((r) => comps.includes(r.entity_key)), "entity_key", COMPONENT_NAMES, comps)} source={usaSrc} />
        </Card>
        <Card>
          <CardTitle sub={`Paid employees, mid-March ${empYear}. Select a tile to open the industry.`} action={<Link className="link text-sm" href="/industries">Defense Manufacturing</Link>}>Where the manufacturing jobs are</CardTitle>
          <TreemapChart title={`Employment in defense-relevant manufacturing industries, ${empYear}`} unit="employees" height={300}
            data={sixLatest.map((r, n) => ({ name: SHORT[r.entity_key] ?? r.entity_label ?? r.entity_key, value: r.value ?? undefined, slot: n % 8, href: `/industries/${r.entity_key.split(":")[1]}` }))} source={cbpSrc} />
          <p className="mt-2 text-xs text-muted">These industries also serve commercial customers; CBP does not separate defense work.</p>
        </Card>
        <Card>
          <CardTitle sub="Paid employees in the pay period including March 12, for the reference years loaded">Employment in key industries</CardTitle>
          <BarChart title="Employment in selected defense-relevant industries by year" unit="employees"
            categories={trendKeys.map((k) => SHORT[k])}
            series={Array.from(new Set(emp.rows.map((r) => r.period))).sort().map((p, i) => ({ name: p, slot: i, data: trendKeys.map((k) => emp.rows.find((r) => r.entity_key === k && r.period === p)?.value ?? null) }))} source={cbpSrc} />
          <p className="mt-2 text-xs text-muted">2017 and 2022 are tabulated on a NAICS 2017 basis and 2023 on NAICS 2022; the codes shown did not change between the two.</p>
        </Card>
      </div>

      <section aria-labelledby="na">
        <h2 id="na" className="mb-1 text-lg font-semibold">Not yet available</h2>
        <p className="mb-3 text-sm text-muted">These indicators are part of the dashboard design but have no verified data loaded. They are shown as missing, never as zero.</p>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{o.not_available.map((n) => <NotAvailableCard key={n.label} label={n.label} reason={n.reason} />)}</div>
      </section>

      <Card>
        <CardTitle sub="Which datasets feed this dashboard" action={<Link className="link text-sm" href="/data">Data and methodology</Link>}>Data coverage</CardTitle>
        <ul className="grid grid-cols-1 gap-x-6 gap-y-1.5 text-sm sm:grid-cols-2">
          {o.datasets.map((d) => (
            <li key={d.slug} className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-b border-line/60 py-1">
              <span className="min-w-0 truncate">{d.name}</span>
              {d.loaded ? <Badge tone="positive">{formatValue(d.row_count, undefined, { compact: false })} rows · {d.retrieved_at}</Badge> : <Badge tone="caution">Not loaded</Badge>}
            </li>
          ))}
        </ul>
        <div className="mt-4"><SourceList sources={o.sector.sources} title="Sector definition sources" /></div>
      </Card>
    </div>
  );
}
