import { sendSummaryEmail } from '../services/emailReport';
function parseArgs() { const args = process.argv.slice(2); const out: any = {}; for (const a of args) { const [k, v] = a.split('='); if (k === '--correo') out.correo = v; } return out; }
(async () => {
  const { correo } = parseArgs();
  // Log CLI sendEmail argument
  console.log('[cli/sendEmail] correo arg', correo);
  await sendSummaryEmail(correo ? [correo] : undefined);
})().catch(err => {
  console.error(err);
  process.exit(2);
});
