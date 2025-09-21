import mssql from 'mssql';
function parseConnection(input: string): mssql.config | string {
  const s = (input || '').trim();
  if (!s) throw new Error('Empty connection string');
  const norm = s.replace(/^sqlserver:\/\//i, 'mssql://');
  if (/^mssql:\/\//i.test(norm)) return norm;
  const parts = norm.split(';').map(p => p.trim()).filter(Boolean);
  const kv: Record<string,string> = {};
  for (const p of parts) {
    const idx = p.indexOf('=');
    if (idx === -1) continue;
    const k = p.slice(0, idx).trim().toLowerCase();
    const v = p.slice(idx+1).trim();
    kv[k] = v;
  }
  const serverRaw = kv['server'] || kv['data source'] || kv['address'] || kv['addr'] || kv['network address'];
  if (!serverRaw) throw new Error('No Server= found in connection string');
  let server = serverRaw; let port: number | undefined;
  const m = serverRaw.match(/^(.*?),(\d+)$/);
  if (m) { server = m[1]; port = parseInt(m[2], 10); }
  const user = kv['uid'] || kv['user id'] || kv['user'];
  const password = kv['pwd'] || kv['password'];
  const database = kv['database'] || kv['initial catalog'];
  const encryptStr = (kv['encrypt'] ?? 'true').toLowerCase();
  const tscStr = (kv['trustservercertificate'] ?? kv['trust server certificate'] ?? 'true').toLowerCase();
  const encrypt = ['true','yes','1'].includes(encryptStr);
  const trustServerCertificate = ['true','yes','1'].includes(tscStr);
  const cfg: mssql.config = {
    server, user, password, port,
    options: { database, encrypt, trustServerCertificate },
    pool: { max: 5, min: 0, idleTimeoutMillis: 30000 }
  };
  return cfg;
}
export type Db = { query: (sql: string, params?: Record<string, any>) => Promise<{ rows: any[] }>; close: () => Promise<void>; };
export async function connect(raw: string): Promise<Db> {
  const config = parseConnection(raw);
  const pool = await mssql.connect(config as any);
  return {
    async query(sql: string, params: Record<string, any> = {}) {
      const req = pool.request();
      for (const [k, v] of Object.entries(params)) {
        const type = typeof v === 'number' ? mssql.Int : mssql.NVarChar;
        req.input(k, type as any, v);
      }
      const res = await req.query(sql);
      return { rows: (res.recordset ?? []) as any[] };
    },
    async close() { await pool.close(); }
  };
}
