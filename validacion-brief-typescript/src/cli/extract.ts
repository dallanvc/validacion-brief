import { validateAll } from '../services/briefExec'; 
import { validateMesasFechas } from '../services/ConfiguracionMesasPage';
(async () => { await validateAll(); 
    //await validateMesasFechas(); 
})().catch(err => { console.error(err); 
    process.exit(2);
 });
