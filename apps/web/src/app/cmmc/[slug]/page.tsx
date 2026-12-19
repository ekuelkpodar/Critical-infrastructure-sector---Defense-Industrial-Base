import Link from "next/link";
import { Callout, Card, DefinitionList } from "@atlas/ui";
import { ContentDetailPage, detailMetadata } from "@/components/content";

type P = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: P) { return detailMetadata("guidance_topics", (await params).slug); }
const ORDER = ["what_it_is", "why_it_matters", "key_points", "requirement_themes", "evidence_examples", "common_pitfalls", "rev3_changes", "official_references"];

export default async function CmmcTopic({ params }: P) {
  const { slug } = await params;
  return <ContentDetailPage table="guidance_topics" slug={slug} moduleHref="/cmmc" order={ORDER}
    notice={<Callout tone="caution" title="Educational summary">Requirement themes are paraphrased to help you learn; they are not the text of NIST SP 800-171 or 32 CFR Part 170. Read the official publications before implementing or assessing anything.</Callout>}
    aside={(d) => (
      <Card>
        <h2 className="mb-2 text-base font-semibold">{d.family_id ? "Family record" : "Where this fits"}</h2>
        {d.family_id ? <DefinitionList items={[["Family", `${d.family_id} (${d.family_abbrev})`], ["Requirements in Rev. 2", d.requirements_rev2], ["Assessed at", "CMMC Level 2 (and Level 3)"]]} /> : <p className="text-sm text-muted">{d.category}</p>}
        <ul className="mt-3 space-y-1 text-sm">
          <li><Link className="link" href="/cmmc">All CMMC topics</Link></li>
          <li><Link className="link" href="/assessment">Readiness self-assessment</Link></li>
          <li><Link className="link" href="/cyber-defense">Defensive controls library</Link></li>
        </ul>
      </Card>
    )} />;
}
