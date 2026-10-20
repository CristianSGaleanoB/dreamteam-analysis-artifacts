import { app } from './app.js';
import { config } from './config/env.js';
import { connectDatabase, disconnectDatabase } from './database/connection.js';
import { seedDefaultAdminKey } from './database/seed.js';

async function bootstrap(): Promise<void> {
  try {
    await connectDatabase(config.dbUrl);
    console.log(`Connected to MongoDB at ${config.dbUrl}`);

    await seedDefaultAdminKey(config.defaultAdminKey);
    console.log(`Admin key initialized: ${config.defaultAdminKey}`);

    const server = app.listen(config.port, () => {
      console.log(`Webinar API listening on http://localhost:${config.port}`);
    });

    const shutdown = async (signal: string): Promise<void> => {
      console.log(`Received ${signal}. Shutting down gracefully...`);
      server.close(async () => {
        await disconnectDatabase();
        console.log('MongoDB disconnected. Process exiting.');
        process.exit(0);
      });
    };

    process.on('SIGINT', () => void shutdown('SIGINT'));
    process.on('SIGTERM', () => void shutdown('SIGTERM'));
  } catch (error) {
    console.error('Fatal error during application startup:', error);
    process.exit(1);
  }
}

void bootstrap();
