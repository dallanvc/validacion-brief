import { validateAll } from '../services/briefExec'; 
import { validateMesasFechas } from '../services/ConfiguracionMesasPage'; 
import { sendSummaryEmail } from '../services/emailReport';
function parseArgs() { const args = process.argv.slice(2); 
const out: any = {}; 
for (const a of args) { const [k, v] = a.split('='); 
    if (k === '--promos') out.promos = v?.split(',') ?? ['all'];
    if (k === '--correo') out.correo = v; } return out; }
(async () => {
  const { promos, correo } = parseArgs();
  // Log CLI arguments for troubleshooting
  console.log('[cli/brief] Parsed arguments', { promos, correo });
  await validateAll(promos);
  // await validateMesasFechas();
  if (correo) {
    await sendSummaryEmail([correo]);
  } else {
    try {
      await sendSummaryEmail(undefined);
    } catch (e) {parseArgs
      console.log('(correo omitido)', e);
    }
  }
})().catch(err => {
  console.error(err);
  process.exit(2);
});
