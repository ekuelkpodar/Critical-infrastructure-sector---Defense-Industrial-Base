import Link from "next/link";
import { Card } from "@atlas/ui";
import { ContentDetailPage, detailMetadata } from "@/components/content";
import { SegmentStats } from "@/components/SegmentStats";

type P = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: P) { return detailMetadata("products", (await params).slug); }
const ORDER = ["what_it_is", "military_role", "key_subsystems", "industrial_base", "supply_chain_considerations", "cybersecurity_considerations", "example_programs", "trends"];

export default async function Capability({ params }: P) {
  const { slug } = await params;
  return <ContentDetailPage table="products" slug={slug} moduleHref="/capabilities" order={ORDER}
    before={(d) => (d.naics?.length ? <SegmentStats codes={d.naics} /> : null)}
    aside={(d) => d.naics?.length ? (
      <Card>
        <h2 className="mb-2 text-base font-semibold">Closest industry classes</h2>
        <ul className="flex flex-wrap gap-1.5">{d.naics.map((c: string) => <li key={c}><Link href={`/industries/${c}`} className="rounded-full border border-line px-2.5 py-0.5 font-mono text-sm hover:border-accent">NAICS {c}</Link></li>)}</ul>
        <p className="mt-2 text-xs text-muted">Editorial mapping for learning. Statistics for these classes include commercial as well as defense work.</p>
      </Card>
    ) : null} />;
}
