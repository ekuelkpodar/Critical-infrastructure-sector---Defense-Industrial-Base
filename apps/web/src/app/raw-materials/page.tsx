import type { Metadata } from "next";
import { Badge, Callout } from "@atlas/ui";
import { ContentBrowser } from "@/components/ContentBrowser";
import { getList } from "@/components/content";
import { PageHeader, crumbsFor } from "@/components/PageHeader";

export const metadata: Metadata = { title: "Critical Materials", description: "The metals, minerals and specialty materials the defense industrial base depends on — from titanium and rare earth elements to energetic precursors and semiconductor inputs — and why each matters." };

export default async function Page() {
  const list = await getList("materials");
  return (
    <div>
      <PageHeader title="Critical Materials" crumbs={crumbsFor("/raw-materials")} badges={<Badge>{list.count} critical materials</Badge>} description="The metals, minerals and specialty materials the defense industrial base depends on — from titanium and rare earth elements to energetic precursors and semiconductor inputs — and why each matters." />
      
      <ContentBrowser items={list.items} noun="raw materials" />
    </div>
  );
}
