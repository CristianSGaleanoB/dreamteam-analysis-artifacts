import "dotenv/config";

import app from "./app";
import { connectDatabase } from "./config/database";

const PORT = Number(process.env.PORT) || 3005;

async function startServer(): Promise<void> {
  try {
    await connectDatabase();

    app.listen(PORT, () => {
      console.log(`Webinar API running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start Webinar API:", error);
    process.exit(1);
  }
}

void startServer();
