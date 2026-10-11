import app from './app.js';
import { connectDatabase } from './config/database.js';
import { ensureAdminKey } from './utils/api-key.js';

const PORT = process.env.PORT ?? '3005';
const DB_URL = process.env.DB_URL;

if (!DB_URL) {
  console.error('DB_URL is not defined in environment variables');
  process.exit(1);
}

await connectDatabase(DB_URL);

const bootstrapKey = await ensureAdminKey();

if (bootstrapKey) {
  console.log(`Admin API Key created: ${bootstrapKey.apiKey}`);
}

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
