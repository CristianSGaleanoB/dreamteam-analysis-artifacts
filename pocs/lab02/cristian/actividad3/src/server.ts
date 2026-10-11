import "dotenv/config";

import { createApp } from "./app.js";
import { connectToDatabase } from "./db.js";

const port = Number(process.env.PORT ?? 3005);
const dbUrl = process.env.DB_URL;
const initialAdminApiKey = process.env.INITIAL_ADMIN_API_KEY;

if (!dbUrl || !initialAdminApiKey) {
  throw new Error("DB_URL and INITIAL_ADMIN_API_KEY must be configured in .env");
}

const { client, repository } = await connectToDatabase(dbUrl);
await repository
  .createApiKey({ apiKey: initialAdminApiKey, scope: "admin" })
  .catch((error: unknown) => {
    if (!(error instanceof Error) || !error.message.includes("duplicate key")) throw error;
  });

const server = createApp({ repository }).listen(port, () => {
  console.log(`Webinar API listening on port ${port}`);
});

async function shutdown(): Promise<void> {
  server.close();
  await client.close();
}

process.on("SIGINT", () => void shutdown());
process.on("SIGTERM", () => void shutdown());
