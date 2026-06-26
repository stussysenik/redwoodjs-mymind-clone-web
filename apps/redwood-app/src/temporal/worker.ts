import { Worker } from "@temporalio/worker";
import * as activities from "./activities.js"; // Needs .js or handled by ts-node
import dotenv from "dotenv";

dotenv.config({ path: "../../.env" });

async function run() {
  const worker = await Worker.create({
    workflowsPath: new URL('./workflows.ts', import.meta.url).pathname,
    activities,
    taskQueue: "cards-queue",
  });

  await worker.run();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
