import fs from 'fs/promises'; import path from 'path'; import { sendHtmlEmail } from '../infra/notifications/email';
type PromoSummary = {
  promo: string;
  status: 'OK' | 'ERROR' | 'SKIPPED';
  errors: number;
  details: string;
};
async function readJson(p: string) { try { return JSON.parse(await fs.readFile(p, 'utf8')); } catch { return null; } }
export async function buildSummary(): Promise<{ html: string; rows: PromoSummary[] }> {
  const base = path.resolve('pages/Brief/Validaciones');
  // Log the base directory we are reading from
  console.log('[buildSummary] Reading summaries from', base);
  const dirs = await fs.readdir(base).catch(() => []);
    const rows: PromoSummary[] = [];
  for (const d of dirs) {
    const promoPath = path.join(base, d);
    const stat = await fs.lstat(promoPath).catch(() => null);
    if (!stat || !stat.isDirectory()) continue;
    const files = [
      'validacion_multiplicador.json',
      'validacion_equivalencias.json',
      'validacion_configuraciones.json',
      'validacion_premios.json',
      'validacion_etapas.json'
    ];
    let hasError = false;
    let errorCount = 0;
    let allSkipped = true;
    const categoryStatuses: Record<string, string> = {};
    for (const f of files) {
      const j = await readJson(path.join(promoPath, f));
      const category = f
        .replace('validacion_', '')
        .replace('.json', '')
        .replace('_', ' ')
        .replace(/\w/g, c => c.toUpperCase());
      if (!j) {
        categoryStatuses[category] = 'SKIPPED';
        continue;
      }
      categoryStatuses[category] = j.status ?? 'SKIPPED';
      if (j.status !== 'SKIPPED') allSkipped = false;
      if (j.status === 'ERROR') {
        hasError = true;
        errorCount++;
      }
    }
    const status: any = allSkipped ? 'SKIPPED' : hasError ? 'ERROR' : 'OK';
    // Build details string summarising status per category
    const details = Object.entries(categoryStatuses)
      .map(([cat, st]) => `${cat}: ${st}`)
      .join('; ');
    rows.push({ promo: d, status, errors: errorCount, details });
  }
  // Log the number of promotions summarised and their statuses
  console.log('[buildSummary] Promotions summarised', rows);
  const html = `<div style="font-family:Arial,Helvetica,sans-serif"><h3>Resumen de validaciones BRIEF</h3><table border="1" cellspacing="0" cellpadding="6"><tr><th>Promoción</th><th>Estado</th><th>Errores</th><th>Detalles</th></tr>${rows
    .map(r => `<tr><td>${r.promo}</td><td>${r.status === 'OK' ? '✅ OK' : r.status === 'ERROR' ? '❌ ERROR' : '⏭️ SKIPPED'}</td><td style="text-align:center">${r.errors}</td><td>${r.details}</td></tr>`)
    .join('')}</table></div>`;
  return { html, rows };
}
export async function sendSummaryEmail(extraTo?: string[]) {
  const { html, rows } = await buildSummary();
  const incorrectas = rows.filter(r => r.status === 'ERROR').map(r => r.promo);
  const subject = incorrectas.length
    ? `BRIEF: ${incorrectas.length} promociones con errores (${incorrectas.join(', ')})`
    : `BRIEF: todas las promociones OK`;
  // Log the email subject and recipients before sending
  console.log('[sendSummaryEmail] Subject:', subject);
  console.log('[sendSummaryEmail] Extra recipients:', extraTo);
  await sendHtmlEmail(subject, html, extraTo);
}
