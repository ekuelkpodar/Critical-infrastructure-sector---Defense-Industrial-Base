import type { Metadata } from "next";
import { Callout } from "@atlas/ui";
import { Library } from "@/components/Library";

export const metadata: Metadata = { title: "Capability Encyclopedia", description: "Educational profiles of U.S. defense capability areas - aircraft, ships, missiles, munitions, vehicles, space, sensors and command systems - and the industrial base behind each." };

export default function Capabilities() {
  return <Library href="/capabilities" table="products" title="Capability Encyclopedia" noun="capability areas"
    description="What each major defense capability area is, what it does for the joint force, and which parts of the industrial base, supply chain and cybersecurity picture it depends on."
    notice={<Callout title="Educational scope">Profiles describe capability areas and their industrial base at a general level from public sources. They contain no performance data, design details, quantities, vulnerabilities or program schedules, and naming a public program is not an assessment of it.</Callout>}
    facets={[{ key: "category", label: "Domain" }]} />;
}
