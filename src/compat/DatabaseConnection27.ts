import { getConnection } from '../infra/db/ConnectionFactory'; import { queries } from '../config/queries'; import { config } from '../config';
/**
 * Executes the multiplicador query for a given promoId. Logs the query text
 * and parameters prior to execution so that you can see exactly what is
 * sent to the database. Note that the SQL templates in `queries` expect a
 * parameter named `idSegmento`, so we bind that value explicitly rather
 * than relying on the name of the function argument. This does not alter
 * functionality; it simply ensures the parameter name matches the template.
 */
export async function queryMultiplicador(promoId: number) {
  const db = await getConnection('promos');
  const sql = queries.multiplicador(config.DB_SCHEMA_PROMOS);
  // Log the query and parameters for debugging purposes
  console.log('[DB] queryMultiplicador executing', { sql, params: { idPromocion: promoId } });
  const { rows } = await db.query(sql, { idPromocion: promoId });
  console.log('[DB] queryMultiplicador returned rows:', rows?.length ?? 0);
  await db.close();
  return rows;
}

/**
 * Executes the equivalencias query for a given promoId. Logs the query text
 * and parameters prior to execution.
 */
export async function queryEquivalencias(promoId: number) {
  const db = await getConnection('promos');
  const sql = queries.equivalencias(config.DB_SCHEMA_PROMOS);
  console.log('[DB] queryEquivalencias executing', { sql, params: { idPromocion: promoId } });
  const { rows } = await db.query(sql, { idPromocion: promoId });
  console.log('[DB] queryEquivalencias returned rows:', rows?.length ?? 0);
  await db.close();
  return rows;
}

/**
 * Executes the configuraciones query for a given promoId. Logs the query text
 * and parameters prior to execution.
 */
export async function queryConfiguraciones(promoId: number) {
  const db = await getConnection('promos');
  const sql = queries.configuraciones(config.DB_SCHEMA_PROMOS);
  console.log('[DB] queryConfiguraciones executing', { sql, params: { idPromocion: promoId } });
  const { rows } = await db.query(sql, { idPromocion: promoId });
  console.log('[DB] queryConfiguraciones returned rows:', rows?.length ?? 0);
  await db.close();
  return rows;
}

/**
 * Executes the premios query for a given promoId. Logs the query text
 * and parameters prior to execution.
 */
export async function queryPremios(promoId: number) {
  const db = await getConnection('promos');
  const sql = queries.premios(config.DB_SCHEMA_PROMOS);
  console.log('[DB] queryPremios executing', { sql, params: { idPromocion: promoId } });
  const { rows } = await db.query(sql, { idPromocion: promoId });
  console.log('[DB] queryPremios returned rows:', rows?.length ?? 0);
  await db.close();
  return rows;
}

/**
 * Executes the etapas query for a given promoId. Logs the query text
 * and parameters prior to execution.
 */
export async function queryEtapas(promoId: number) {
  const db = await getConnection('promos');
  const sql = queries.etapas(config.DB_SCHEMA_PROMOS);
  console.log('[DB] queryEtapas executing', { sql, params: { idPromocion: promoId } });
  const { rows } = await db.query(sql, { idPromocion: promoId });
  console.log('[DB] queryEtapas returned rows:', rows?.length ?? 0);
  await db.close();
  return rows;
}

/**
 * Retrieves all execution segments for a given promotion. Each row contains
 * the id and name of the segment. This function is used when performing
 * validations per segment, similar to the Playwright implementation. It
 * accepts the promotion ID and uses the `segmentos` SQL template defined
 * in `src/config/queries.ts`. The parameter is bound as `idPromocion` to
 * match the SQL template.
 */
export async function querySegmentos(promoId: number) {
  const db = await getConnection('promos');
  const sql = queries.segmentos(config.DB_SCHEMA_PROMOS);
  console.log('[DB] querySegmentos executing', { sql, params: { idPromocion: promoId } });
  const { rows } = await db.query(sql, { idPromocion: promoId });
  console.log('[DB] querySegmentos returned rows:', rows?.length ?? 0);
  await db.close();
  return rows;
}

/**
 * Executes the segment‑level multiplicador query for a given segment ID.
 * This fetches the multiplicador schedule associated with the specified
 * execution segment. The SQL template filters on `id_ejecucion_segmento`.
 */
export async function queryMultiplicadorSeg(segmentId: number) {
  const db = await getConnection('promos');
  const sql = queries.multiplicadorSeg(config.DB_SCHEMA_PROMOS);
  console.log('[DB] queryMultiplicadorSeg executing', { sql, params: { idSegmento: segmentId } });
  const { rows } = await db.query(sql, { idSegmento: segmentId });
  console.log('[DB] queryMultiplicadorSeg returned rows:', rows?.length ?? 0);
  await db.close();
  return rows;
}

/**
 * Executes the segment‑level equivalencias query for a given segment ID.
 * This fetches the equivalence rules associated with the specified
 * execution segment. The SQL template filters on `id_ejecucion_segmento`.
 */
export async function queryEquivalenciasSeg(segmentId: number) {
  const db = await getConnection('promos');
  const sql = queries.equivalenciasSeg(config.DB_SCHEMA_PROMOS);
  console.log('[DB] queryEquivalenciasSeg executing', { sql, params: { idSegmento: segmentId } });
  const { rows } = await db.query(sql, { idSegmento: segmentId });
  console.log('[DB] queryEquivalenciasSeg returned rows:', rows?.length ?? 0);
  await db.close();
  return rows;
}

/**
 * Executes the segment‑level configuraciones query for a given segment ID.
 * This fetches configuration values (codigo_compuesto to valor_entero) for
 * the specified execution segment. The SQL template filters on
 * `id_ejecucion_segmento`.
 */
export async function queryConfiguracionesSeg(segmentId: number) {
  const db = await getConnection('promos');
  const sql = queries.configuracionesSeg(config.DB_SCHEMA_PROMOS);
  console.log('[DB] queryConfiguracionesSeg executing', { sql, params: { idSegmento: segmentId } });
  const { rows } = await db.query(sql, { idSegmento: segmentId });
  console.log('[DB] queryConfiguracionesSeg returned rows:', rows?.length ?? 0);
  await db.close();
  return rows;
}

/**
 * Executes the segment‑level premios query for a given segment ID.
 * This returns the prize definitions (min/max conditions, prize value and
 * winners count) for the specified execution segment. The SQL template
 * filters on `id_ejecucion_segmento`.
 */
export async function queryPremiosSeg(segmentId: number) {
  const db = await getConnection('promos');
  const sql = queries.premiosSeg(config.DB_SCHEMA_PROMOS);
  console.log('[DB] queryPremiosSeg executing', { sql, params: { idSegmento: segmentId } });
  const { rows } = await db.query(sql, { idSegmento: segmentId });
  console.log('[DB] queryPremiosSeg returned rows:', rows?.length ?? 0);
  await db.close();
  return rows;
}

/**
 * Executes the segment‑level etapas query for a given segment ID.
 * Returns all stages with their names and date ranges for the execution
 * segment. The SQL template filters on `id_ejecucion_segmento` and orders
 * by start date.
 */
export async function queryEtapasSeg(segmentId: number) {
  const db = await getConnection('promos');
  const sql = queries.etapasSeg(config.DB_SCHEMA_PROMOS);
  console.log('[DB] queryEtapasSeg executing', { sql, params: { idSegmento: segmentId } });
  const { rows } = await db.query(sql, { idSegmento: segmentId });
  console.log('[DB] queryEtapasSeg returned rows:', rows?.length ?? 0);
  await db.close();
  return rows;
}
