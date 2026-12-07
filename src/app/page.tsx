import { OverviewClient } from "@/components/OverviewClient";
import { CHANNELS } from "@/data/channels";
import { runScenario } from "@/model/scenarios";

export default function HomePage() {
  const model = runScenario(CHANNELS.map((c) => c.input));

  return <OverviewClient model={model} />;
}
