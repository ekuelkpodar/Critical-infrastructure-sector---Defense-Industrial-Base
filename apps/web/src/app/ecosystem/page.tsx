import Link from "next/link";
import type { Metadata } from "next";
import { Badge, Callout, Card, CardTitle, SourceList } from "@atlas/ui";
import { SunburstChart } from "@/components/charts";
import { LinkCard } from "@/components/content";
import { PageHeader, crumbsFor } from "@/components/PageHeader";
import { api } from "@/lib/api";
import { sourceLine } from "@/lib/series";

export const metadata: Metadata = { title: "Industry Ecosystem", description: "The structure of the defense industrial base: the manufacturing industries where most defense platforms are built, plus the prime, sub-tier, service, research and government roles classified elsewhere." };

export default async function Ecosystem() {
  const d = await api<any>("/industries");
  const codes = new Set(d.industries.map((i: any) => i.code));
  const by = (parent: string | null) => d.industries.filter((i: any) => i.parent === parent);
  const roots = d.industries.filter((i: any) => !i.parent || !codes.has(i.parent));
  // Draw from the highest levels that have a published count: a group without a national total (e.g. 332) is skipped
  // and its counted descendants become rings of their own.
  const byCode = new Map<string, any>(d.industries.map((i: any) => [i.code, i]));
  const countedAncestor = (i: any): boolean => { let p = byCode.get(i.parent); while (p) { if (p.establishments != null) return true; p = byCode.get(p.parent); } return false; };
  const drawn = d.industries.filter((i: any) => i.establishments != null && !countedAncestor(i));
  const tree = drawn.map((g: any, n: number) => ({
    name: `${g.code} ${short(g.title)}`, slot: n, value: g.establishments ?? undefined,
    children: by(g.code).map((c: any) => ({ name: `${c.code} ${short(c.title)}`, value: c.establishments ?? undefined })).filter((c: any) => c.value),
  }));
  // A parent's value must equal the sum of its drawn children, or ECharts leaves a gap; let children define it when present.
  for (const g of tree) if (g.children.length) delete (g as any).value;
  return (
    <div className="space-y-6">
      <PageHeader title="Industry Ecosystem" crumbs={crumbsFor("/ecosystem")} badges={<><Badge tone="accent">NAICS 2022</Badge><Badge>{d.industries.length} industry categories</Badge><Badge>{d.ecosystem.length} wider ecosystem categories</Badge></>}
        description="Aerospace, shipbuilding, ordnance, armored vehicles and guidance electronics are where most defense platforms are built. The wider ecosystem also includes sub-tier component makers, services, research organisations and government-owned plants that statistics classify elsewhere or not at all." />
      <Callout title="No NAICS code is defense-only">{d.note}</Callout>
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Card>
          <CardTitle sub={`Inner ring: industry groups. Outer ring: industries with published counts. Sized by establishments, ${d.establishments_period}. Select a segment to zoom.`}>Defense-related manufacturing by industry</CardTitle>
          <SunburstChart title={`Defense-related manufacturing structure by establishments, ${d.establishments_period}`} unit="establishments" height={430} data={tree} source={sourceLine(d.establishments_provenance)} />
          <p className="mt-2 text-xs text-muted">Only categories with a published national count are drawn; some detailed industries are not in the loaded extract.</p>
        </Card>
        <Card>
          <CardTitle sub="Top-level industries in the taxonomy" action={<Link className="link text-sm" href="/industries">Full taxonomy</Link>}>Manufacturing groups</CardTitle>
          <ul className="divide-y divide-line">
            {roots.map((g: any) => (
              <li key={g.code} className="py-2.5">
                <Link href={`/industries/${g.code}`} className="group flex items-baseline gap-3">
                  <span className="num w-12 shrink-0 font-mono text-sm text-muted">{g.code}</span>
                  <span className="min-w-0 flex-1"><span className="font-medium group-hover:text-accent">{g.title}</span><span className="line-clamp-2 block text-sm text-muted">{g.description}</span></span>
                  <span className="num shrink-0 text-sm text-muted">{g.establishments != null ? g.establishments.toLocaleString() : "—"}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      </div>
      <section aria-labelledby="wider">
        <h2 id="wider" className="text-lg font-semibold">The wider defense industrial ecosystem</h2>
        <p className="mb-3 mt-1 max-w-[80ch] text-sm text-muted">Roles across the supplier tiers — primes, sub-tier suppliers, services, research and government industrial facilities — that do not map to a single NAICS code. Each profile lists the codes it is cross-referenced to.</p>
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {d.ecosystem.map((e: any) => (
            <li key={e.slug}><LinkCard href={e.route} title={e.name} meta={e.crosswalk.slice(0, 4).map((c: any) => <Badge key={c.code} title={c.title}>NAICS {c.code}</Badge>)}>{e.summary}</LinkCard></li>
          ))}
        </ul>
      </section>
      <Card><SourceList sources={d.sources} /></Card>
    </div>
  );
}
const short = (t: string) => t.replace(/ Manufacturing$/, "").replace(/, and /g, " and ").replace(/^(.{34}).+$/, "$1…");
