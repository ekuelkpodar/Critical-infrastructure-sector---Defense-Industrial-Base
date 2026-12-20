import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Badge, Callout, Loading } from "@atlas/ui";
import { PageHeader, crumbsFor } from "@/components/PageHeader";
import { StatExplorer } from "@/components/StatExplorer";

export const metadata: Metadata = { title: "Procurement Statistics", description: "DoD contract obligations by fiscal year, component, industry and state, each as a dated observation from USAspending.gov." };

export default function Page() {
  return (
    <div>
      <PageHeader title="Procurement Statistics" crumbs={crumbsFor("/statistics")} badges={<Badge tone="accent">Public statistics</Badge>} description="DoD contract obligations by fiscal year, component, industry (NAICS as coded on each award) and state of performance, each as a dated observation." />
      <div className="mb-5"><Callout title="What is and is not here">Loaded: USAspending.gov DoD contract obligations (award types A–D), fiscal years 2017–2025, nationally, by component, by the top 25 NAICS codes and by state of performance. Not loaded: grants and other transaction agreements, subcontract flows, budget authority, RDT&E appropriations and production quantities. Obligations are not outlays or contractor revenue, and nominal dollars are not adjusted for inflation.</Callout></div>
      <Suspense fallback={<Loading />}><StatExplorer domains={["procurement"]} defaultMetric="dod-contract-obligations" /></Suspense>
    </div>
  );
}
