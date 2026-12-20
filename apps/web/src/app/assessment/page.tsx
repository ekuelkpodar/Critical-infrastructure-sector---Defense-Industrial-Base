import type { Metadata } from "next";
import { Badge } from "@atlas/ui";
import { PageHeader } from "@/components/PageHeader";
import { Assessment } from "./Assessment";

export const metadata: Metadata = { title: "CMMC Readiness Self-Assessment", description: "A private, voluntary self-assessment of cybersecurity readiness practices across sixteen domains aligned to the CMMC requirement families.", robots: { index: false, follow: false } };
export default function Page() {
  return (
    <div>
      <PageHeader title="CMMC Readiness Self-Assessment" crumbs={[{ href: "/", label: "Home" }, { href: "/browse/security", label: "Security and Safety" }, { label: "Self-Assessment" }]} actions={false}
        badges={<><Badge tone="caution">Private to you</Badge><Badge>Educational — not a CMMC assessment or SPRS score</Badge></>}
        description="Rate your organisation’s practices from 0 to 5 across sixteen domains and get a private profile, radar chart and improvement roadmap. Nothing is published, ranked or shared." />
      <Assessment />
    </div>
  );
}
