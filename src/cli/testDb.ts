import { getConnection } from '../infra/db/ConnectionFactory';
(async () => { const db = await getConnection('promos'); const { rows } = await db.query('SELECT 1 as ok'); await db.close(); console.log('PROMOS DB OK:', rows);
  const db2 = await getConnection('mesas'); const { rows: rows2 } = await db2.query('SELECT 1 as ok'); await db2.close(); console.log('MESAS DB OK:', rows2); })().catch(e => { console.error('DB TEST FAIL:', e); process.exit(2); });
