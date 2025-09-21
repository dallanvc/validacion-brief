import { connect, Db } from './mssql';
import { config } from '../../config';
const registry: Record<string, () => Promise<Db>> = {
  promos: () => connect(config.MSSQL_PROMOS_URL),
  mesas:  () => connect(config.MSSQL_MESAS_URL)
};
export async function getConnection(alias: 'promos' | 'mesas'): Promise<Db> {
  const fn = registry[alias];
  if (!fn) throw new Error(`No connection defined for alias: ${alias}`);
  return fn();
}
