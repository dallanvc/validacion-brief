import { getConnection } from '../infra/db/ConnectionFactory'; import { queries } from '../config/queries'; import { config } from '../config';
export async function queryFechasMesas() { const db = await getConnection('mesas'); const { rows } = await db.query(queries.fechasMesas(config.DB_SCHEMA_MESAS)); await db.close(); return rows; }
