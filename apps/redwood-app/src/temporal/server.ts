import express from "express";
import cors from "cors";
import { Client } from "@temporalio/client";
import dotenv from "dotenv";

// Load from .env file explicitly
dotenv.config({ path: "../../.env" });

const app = express();
app.use(cors());
app.use(express.json());

app.post("/api/temporal/start", async (req, res) => {
  const { id, url, title, text, type } = req.body;
  try {
    const client = new Client();
    const handle = await client.workflow.start("processCardWorkflow", {
      taskQueue: "cards-queue",
      args: [{ id, url, title, text, type }],
      workflowId: `card-workflow-${id}`,
    });
    res.json({ workflowId: handle.workflowId });
  } catch (e) {
    res.status(500).json({ error: String(e) });
  }
});

const PORT = 4000;
app.listen(PORT, () => {
  console.log(`Temporal Client HTTP trigger server running on port ${PORT}`);
});
