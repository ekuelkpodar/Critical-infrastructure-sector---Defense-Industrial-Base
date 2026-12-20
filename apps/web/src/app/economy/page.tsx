import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Badge, Callout, Loading } from "@atlas/ui";
import { PageHeader, crumbsFor } from "@/components/PageHeader";
import { StatExplorer } from "@/components/StatExplorer";

export const metadata: Metadata = { title: "Economic Intelligence", description: "Establishments, employment and payroll for the manufacturing industries that make up most of the defense industrial base." };

export default function Page() {
  return (
    <div>
      <PageHeader title="Economic Intelligence" crumbs={crumbsFor("/economy")} badges={<Badge tone="accent">Public statistics</Badge>} description="Establishments, employment and payroll for the manufacturing industries that make up most of the defense industrial base." />
      <div className="mb-5"><Callout title="Choose the right dataset">Loaded: Census County Business Patterns for aerospace, shipbuilding, missiles, ammunition, armored vehicles, small arms and navigation instruments (2017, 2022, 2023). No NAICS code is defense-only: these industries serve commercial and government customers alike, so read them alongside DoD obligations on the procurement page rather than as a count of defense jobs. Also loaded: BLS monthly producer price indexes for aircraft, aircraft engines and parts, shipbuilding and guidance instruments, and monthly aerospace employment from the BLS payroll survey (choose the dataset in the explorer; it is never mixed with County Business Patterns).</Callout></div>
      <Suspense fallback={<Loading />}><StatExplorer domains={["economic"]} defaultMetric="employment" /></Suspense>
    </div>
  );
}
