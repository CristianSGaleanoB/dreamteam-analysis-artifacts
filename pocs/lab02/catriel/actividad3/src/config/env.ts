import dotenv from 'dotenv';

dotenv.config();

export interface AppConfig {
  port: number;
  dbUrl: string;
  defaultAdminKey: string;
}

const rawPort = process.env.PORT;
const parsedPort = rawPort ? Number.parseInt(rawPort, 10) : 3005;

export const config: AppConfig = {
  port: Number.isNaN(parsedPort) ? 3005 : parsedPort,
  dbUrl: process.env.DB_URL ?? 'mongodb://localhost:27017/webinar_db',
  defaultAdminKey: process.env.DEFAULT_ADMIN_KEY ?? 'admin-secret-key-12345',
};
