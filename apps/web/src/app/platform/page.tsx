import Link from "next/link";
import type { Metadata } from "next";
import { Badge, Callout, Card, CardTitle, EmptyState } from "@atlas/ui";
import { PageHeader, crumbsFor } from "@/components/PageHeader";
import { api } from "@/lib/api";

export const metadata: Metadata = { title: "Platform Integration", description: "How the Defense Industrial Base Intelligence Atlas plugs into the unified 16-sector Critical Infrastructure Intelligence platform: the sector manifest, shared schema and machine-readable exports." };

const ENGINES = [
  { key: "network_dynamics_engine", title: "Network Dynamics Engine", export: "network", body: "Typed supply-chain categories and cross-sector links with confidence and evidence status. Links carry no weights, because the Atlas holds no verified flow quantities." },
  { key: "regulatory_intelligence_knowledge_graph", title: "Regulatory Intelligence Knowledge Graph", export: "regulatory_graph", body: "Every regulation, standard and program with its legal status, verification date, version history and the result of the latest official-source check (eCFR and Federal Register)." },
  { key: "autonomous_cyber_defense", title: "Autonomous Cyber Defense platform", export: "control_mapping", body: "Defensive controls mapped to threat categories, NIST CSF 2.0 functions and NIST SP 800-171 families, with evidence and verification ideas. Defensive reference data only." },
];

export default async function Platform() {
  const mf = await api<any>("/platform/manifest").catch(() => null);
  if (!mf) return <div className="space-y-5"><PageHeader title="Platform Integration" crumbs={crumbsFor("/platform")} description="The integration contract for the 16-sector platform." /><EmptyState title="The data service is not reachable">Start the API to load the sector manifest.</EmptyState></div>;
  return (
    <div className="space-y-6">
      <PageHeader title="Platform Integration" crumbs={crumbsFor("/platform")}
        description="This atlas is Sector 06 of a planned unified Critical Infrastructure Intelligence platform. Every sector atlas shares one schema, one publication workflow, one disclosure layer and one integration contract, so the sixteen can be combined without sector-specific code."
        badges={<><Badge tone="accent">Contract v{mf.contract_version}</Badge><Badge>Sector {String(mf.sector.number).padStart(2, "0")} of {mf.sector.of}</Badge></>} />
      <Callout title="What is shared and what is sector-specific">The database schema, knowledge-graph vocabulary, publication workflow, disclosure rules, search, assistant, simulation framework and UI kit are sector-neutral. Each sector contributes its own seed content, data adapters and a few module pages, selected by the <code>ATLAS_SECTOR</code> setting.</Callout>

      <div className="grid gap-5 lg:grid-cols-3">
        {ENGINES.map((e) => (
          <Card key={e.key} className="flex flex-col">
            <h2 className="text-base font-semibold">{e.title}</h2>
            <p className="mt-1 text-sm text-muted">{e.body}</p>
            <a className="link mt-auto pt-3 font-mono text-xs" href={mf.exports[e.export]}>{mf.exports[e.export]}</a>
          </Card>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <Card>
          <CardTitle sub="Published, public records by content type, with their knowledge-graph prefix">Content inventory</CardTitle>
          <table className="w-full text-sm"><thead><tr className="text-left text-xs text-muted"><th className="py-1">Content type</th><th>Graph prefix</th><th className="text-right">Records</th></tr></thead>
            <tbody>{Object.entries(mf.content).map(([k, v]: [string, any]) => <tr key={k} className="border-t border-line/60"><td className="py-1">{v.label}</td><td className="font-mono text-xs">{v.graph_prefix}:</td><td className="num text-right">{v.count}</td></tr>)}</tbody></table>
          <p className="mt-3 text-sm">Knowledge graph: <span className="num">{mf.knowledge_graph.nodes}</span> nodes, <span className="num">{mf.knowledge_graph.edges}</span> edges · <Link className="link" href="/graph">explore</Link></p>
        </Card>
        <Card>
          <CardTitle sub="Registered datasets and whether a published version is loaded">Data inventory</CardTitle>
          <ul className="space-y-1.5 text-sm">{mf.datasets.map((d: any) => <li key={d.slug} className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line/60 pb-1"><span className="font-mono text-xs">{d.slug}</span>{d.loaded ? <Badge tone="positive">version {d.latest_version}</Badge> : <Badge tone="caution">not loaded</Badge>}</li>)}</ul>
          <p className="mt-3 text-sm"><span className="num">{mf.statistics.observations.toLocaleString()}</span> public observations · <Link className="link" href="/data">data and methodology</Link></p>
        </Card>
        <Card>
          <CardTitle sub="The shared vocabulary every sector atlas uses">Schema</CardTitle>
          <dl className="space-y-2 text-sm">
            <div><dt className="font-medium">Relationship types</dt><dd className="font-mono text-xs text-muted">{mf.schema.relationship_types.join(" · ")}</dd></div>
            <div><dt className="font-medium">Observation entities</dt><dd className="font-mono text-xs text-muted">{mf.schema.observation_entities.join(" · ")}</dd></div>
            <div><dt className="font-medium">Finest geography</dt><dd className="text-muted">{mf.schema.geography_levels.join(", ")} — nothing below state level, in any sector</dd></div>
          </dl>
        </Card>
        <Card>
          <CardTitle sub="All sixteen sectors, numbered as in the platform">The 16-sector platform</CardTitle>
          <ol className="grid gap-x-4 gap-y-1 text-sm sm:grid-cols-2">{mf.sectors.map((s: any) => <li key={s.slug} className={s.slug === mf.sector.slug ? "font-semibold text-accent" : ""}><span className="num text-muted">{String(s.number).padStart(2, "0")}</span> {s.name}{s.slug === mf.sector.slug ? " (this atlas)" : ""}</li>)}</ol>
          <p className="mt-3 text-xs text-muted">Sector Risk Management Agencies as listed by CISA. <Link className="link" href="/cross-sector">How the DIB depends on the other fifteen</Link></p>
        </Card>
      </div>
      <p className="text-xs text-muted">Manifest: <a className="link font-mono" href="/api/v1/platform/manifest">/api/v1/platform/manifest</a>. {mf.notice}</p>
    </div>
  );
}
