import Link from "next/link";
import type { Metadata } from "next";
import { Callout } from "@atlas/ui";
import { Library } from "@/components/Library";

export const metadata: Metadata = { title: "Regulatory Intelligence", description: "Laws, regulations, programs, standards and guidance relevant to the defense industrial base, each with its current status, issuing authority and official source." };
const TYPES = [["law", "Law"], ["regulation", "Regulation"], ["program", "Program"], ["voluntary_standard", "Voluntary standard"], ["guidance", "Guidance"]];
export default function Page() {
  return <Library href="/regulations" table="regulatory_documents" title="Regulatory Intelligence" noun="documents" metaKeys={[{ key: "issuing_authority", tone: "neutral" }]}
    facets={[{ key: "doc_type", label: "Type", values: TYPES.map(([value, label]) => ({ value, label })) }, { key: "category", label: "Area" }]}
    description="The laws, regulations, programs, voluntary standards and guidance that shape defense contracting, the protection of controlled information, export control, industrial security and explosives safety. Every entry records its current status and when that status was last verified."
    notice={<>
      <Callout tone="info" title="CMMC is being phased in">The CMMC program rule (32 CFR part 170) took effect on 16 December 2024 and the DFARS rule that puts it into contracts on 10 November 2025, starting a four-phase rollout. Entries with an automated check show what the eCFR and Federal Register reported on the verification date. <Link className="link" href="/cmmc">CMMC education</Link>.</Callout>
      <Callout tone="caution" title="Not legal advice">Summaries are educational. Standards are described, not reproduced. Nothing in the Atlas determines whether an organisation complies with any requirement.</Callout>
    </>} />;
}
