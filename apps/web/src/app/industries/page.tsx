import type { Metadata } from "next";
import { Badge, Callout, Card, CardTitle, SourceList } from "@atlas/ui";
import { BarChart } from "@/components/charts";
import { PageHeader, crumbsFor } from "@/components/PageHeader";
import { IndustryTable } from "@/components/tables";
import { api } from "@/lib/api";
import { sourceLine } from "@/lib/series";

export const metadata: Metadata = { title: "Defense Manufacturing", description: "The NAICS industries where most U.S. defense platforms are built - aerospace, shipbuilding, armored vehicles, ordnance, electronics and engineering services - with establishment counts." };

export default async function Industries() {
  const d = await api<any>("/industries");
  const detailed = d.industries.filter((i: any) => i.level === 6 && i.establishments != null);
  return (
    <div className="space-y-6">
      <PageHeader title="Defense Manufacturing" crumbs={crumbsFor("/industries")} badges={<><Badge tone="accent">NAICS 2022</Badge><Badge>{d.industries.length} categories</Badge></>}
        description="The official industry classes in which most defense platforms, munitions and electronics are made, and the engineering and R&D services behind them. Browse from subsector to six-digit industry." />
      <Callout title="There is no NAICS code for “defense”">{d.note}</Callout>
      {detailed.length > 0 && (
        <Card>
          <CardTitle sub={`Establishments with paid employees, ${d.establishments_period} (County Business Patterns). Select a bar to open the industry.`}>Defense-relevant industries compared</CardTitle>
          <BarChart title={`Establishments in defense-relevant six-digit industries, ${d.establishments_period}`} unit="establishments" horizontal labels height={Math.max(260, detailed.length * 30)}
            categories={detailed.map((g: any) => `${g.code} ${g.title.replace(/ Manufacturing$/, "")}`)}
            series={[{ name: "Establishments", data: detailed.map((g: any) => g.establishments) }]} links={detailed.map((g: any) => `/industries/${g.code}`)} source={sourceLine(d.establishments_provenance)} />
        </Card>
      )}
      <Card>
        <CardTitle sub="Sortable. A dash means the count is not in the loaded extract — it does not mean zero.">Full taxonomy</CardTitle>
        <IndustryTable rows={d.industries} period={d.establishments_period} />
      </Card>
      <Card><SourceList sources={d.sources} /></Card>
    </div>
  );
}
