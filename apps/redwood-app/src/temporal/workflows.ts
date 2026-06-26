import { proxyActivities, sleep } from "@temporalio/workflow";
import type * as activities from "./activities";

const { scrapeCardActivity, classifyCardActivity, updateCardActivity, embedCardActivity } =
  proxyActivities<typeof activities>({
    startToCloseTimeout: "1 minute",
  });

export async function processCardWorkflow(input: {
  id: string;
  url?: string | null;
  title?: string | null;
  text?: string | null;
  type: string;
}) {
  let text = input.text;

  if (input.url && !text) {
    text = await scrapeCardActivity(input.url);
  }

  const enriched = await classifyCardActivity({ ...input, text });

  await updateCardActivity(input.id, enriched);

  await embedCardActivity(input.id, enriched.title + " " + enriched.summary);

  return enriched;
}
