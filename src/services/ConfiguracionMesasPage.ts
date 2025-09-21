import fs from 'fs/promises'; import path from 'path'; import { writeJson } from '../infra/reporting/jsonReporter'; import { queryFechasMesas } from '../compat/DatabaseConnection206';
type MesaCfg = { segmento: string; inicio: string; fin: string }; type MesasConfig = { mesas: MesaCfg[] };
export async function loadMesasConfig(): Promise<MesasConfig> { const p = path.resolve('pages/Brief/JsonGenerales/mesas_config.json'); const raw = await fs.readFile(p, 'utf8'); return JSON.parse(raw); }
export async function validateMesasFechas() {
  const expected = await loadMesasConfig(); const rows = await queryFechasMesas(); const expMap = new Map<string, { inicio: string; fin: string }>();
  for (const m of expected.mesas) expMap.set(m.segmento, { inicio: m.inicio, fin: m.fin });
  const diffs: any[] = []; for (const r of rows) { const e = expMap.get(String(r.segmento)); if (!e) { diffs.push({ segmento: r.segmento, status: 'ERROR', reason: 'Segmento no esperado' }); continue; }
    const okInicio = String(e.inicio) == String(r.inicio); const okFin = String(e.fin) == String(r.fin); if (!okInicio || !okFin) { diffs.push({ segmento: r.segmento, expected: e, found: { inicio: r.inicio, fin: r.fin }, status: 'ERROR' }); } }
  const status = diffs.length ? 'ERROR' : 'OK'; const outDir = path.resolve('pages/Brief/Validaciones/mesas'); await writeJson(path.join(outDir, 'validacion_fechas.json'), { status, diffs, expected, found: rows });
}
