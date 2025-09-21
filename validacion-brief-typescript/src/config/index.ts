import 'dotenv/config';
import { z } from 'zod';
const Env = z.object({
  MSSQL_PROMOS_URL: z.string().min(1),
  MSSQL_MESAS_URL: z.string().min(1),
  EMAIL_ENDPOINT: z.string().optional(),
  EMAIL_KEY: z.string().optional(),
  EMAIL_TO: z.string().email().optional(),
  DB_SCHEMA_PROMOS: z.string().default('dbo'),
  DB_SCHEMA_MESAS: z.string().default('dbo')
});
export type AppConfig = z.infer<typeof Env>;
export const config: AppConfig = Env.parse(process.env);
