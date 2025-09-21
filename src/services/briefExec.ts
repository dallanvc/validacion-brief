import fs from 'fs/promises';
import path from 'path';
import {
	writeJson,
	ensureDir
} from '../infra/reporting/jsonReporter';
import {
    queryMultiplicador,
    queryEquivalencias,
    queryConfiguraciones,
    queryPremios,
    queryEtapas,
    // Segment‑level query functions
    querySegmentos,
    queryMultiplicadorSeg,
    queryEquivalenciasSeg,
    queryConfiguracionesSeg,
    queryPremiosSeg,
    queryEtapasSeg
} from '../compat/DatabaseConnection27';
type Equiv = {
    min: number;
    max?: number;
    puntaje: number;
};
type Premio = {
    condicion_minima: number;
    condicion_maxima: number;
    valor_premio: number;
    cantidad_ganadores: number;
};
type Etapa = {
	nombre: string;orden: number
};
type PromoConfig = {
    nombre?: string;
    multiplicador?: number;
    // equivalencias in the JSON can be a single object or an array
    equivalencias?: any;
    configuraciones?: Record<string, string | number>;
    premios?: Premio[];
    etapas?: any;
};
export async function loadEjecucionConfig(): Promise < Record < string, PromoConfig >> {
	const p = path.resolve('pages/Brief/JsonGenerales/Ejecucion_config.json');
	const raw = await fs.readFile(p, 'utf8');
	return JSON.parse(raw);
}

function outDirForPromo(promoId: string) {
	return path.resolve(`pages/Brief/Validaciones/${promoId}`);
}
export async function validatePromo(promoId: string, cfg: PromoConfig) {
	// log at the start of each promo validation
	console.log('[validatePromo] Starting validation for promo', promoId);
	const outDir = outDirForPromo(promoId);
	await ensureDir(outDir);
    // Validate multiplicador: ensure all DB rows have the expected multiplicador value
    if (typeof cfg.multiplicador === 'number') {
        const rows = await queryMultiplicador(Number(promoId));
        // collect all multiplicador values from DB rows (valor_multiplicador)
        const values = (rows || []).map((r: any) => Number(r.valor_multiplicador));
        const unique = Array.from(new Set(values));
        const status = unique.length === 1 && unique[0] === cfg.multiplicador ? 'OK' : 'ERROR';
        await writeJson(path.join(outDir, 'validacion_multiplicador.json'), {
            promo: promoId,
            expected: cfg.multiplicador,
            found: unique,
            status,
            details: rows
        });
    } else {
        await writeJson(path.join(outDir, 'validacion_multiplicador.json'), {
            promo: promoId,
            status: 'SKIPPED',
            reason: 'No "multiplicador" in JSON'
        });
    }
    // Validate equivalencias: support object or array forms from JSON
    if (cfg.equivalencias) {
        const dbRows = await queryEquivalencias(Number(promoId));
        // Normalize expected: can be object or array
        const normalizeConfig = (input: any): { min: number; max?: number; puntaje: number }[] => {
            if (!input) return [];
            const arr = Array.isArray(input) ? input : [input];
            return arr.map((e: any) => ({
                min: Number(e.minimo ?? e.min ?? e.condicion_minima ?? 0),
                max: e.maximo !== undefined || e.max !== undefined ? Number(e.maximo ?? e.max) : undefined,
                puntaje: Number(e.puntaje ?? e.valor_puntaje ?? 0)
            }));
        };
        const normalizeRows = (rows: any[]): { min: number; max?: number; puntaje: number }[] => {
            return (rows || []).map(r => ({
                min: Number(r.condicion_minima),
                max: r.condicion_maxima !== null && r.condicion_maxima !== undefined ? Number(r.condicion_maxima) : undefined,
                puntaje: Number(r.valor_puntaje)
            }));
        };
        const expectedEq = normalizeConfig(cfg.equivalencias);
        const foundEq = normalizeRows(dbRows);
        // sort both arrays by min then max then puntaje
        const sortFn = (a: any, b: any) => {
            if (a.min !== b.min) return a.min - b.min;
            const aMax = a.max === undefined ? Infinity : a.max;
            const bMax = b.max === undefined ? Infinity : b.max;
            if (aMax !== bMax) return aMax - bMax;
            return a.puntaje - b.puntaje;
        };
        expectedEq.sort(sortFn);
        foundEq.sort(sortFn);
        const status = JSON.stringify(expectedEq) === JSON.stringify(foundEq) ? 'OK' : 'ERROR';
        await writeJson(path.join(outDir, 'validacion_equivalencias.json'), {
            promo: promoId,
            expected: expectedEq,
            found: foundEq,
            status
        });
    } else {
        await writeJson(path.join(outDir, 'validacion_equivalencias.json'), {
            promo: promoId,
            status: 'SKIPPED',
            reason: 'No "equivalencias" in JSON'
        });
    }
    // Validate configuraciones
    if (cfg.configuraciones && Object.keys(cfg.configuraciones).length > 0) {
        const rows = await queryConfiguraciones(Number(promoId));
        // Map DB rows: use codigo_compuesto as key and valor_entero as value
        const foundMap: Record<string, any> = {};
        for (const r of rows) {
            const key = String(r.codigo_compuesto).toUpperCase();
            foundMap[key] = r.valor_entero;
        }
        const diffs: Record<string, { expected: any; found: any }> = {};
        let allOk = true;
        for (const [k, v] of Object.entries(cfg.configuraciones)) {
            const key = String(k).toUpperCase();
            if (String(foundMap[key]) !== String(v)) {
                diffs[key] = { expected: v, found: foundMap[key] };
                allOk = false;
            }
        }
        await writeJson(path.join(outDir, 'validacion_configuraciones.json'), {
            promo: promoId,
            expected: cfg.configuraciones,
            found: foundMap,
            status: allOk ? 'OK' : 'ERROR',
            diffs
        });
    } else {
        await writeJson(path.join(outDir, 'validacion_configuraciones.json'), {
            promo: promoId,
            status: 'SKIPPED',
            reason: 'No "configuraciones" in JSON'
        });
    }
    // Validate premios
    if (cfg.premios && Array.isArray(cfg.premios)) {
        const dbRows = await queryPremios(Number(promoId));
        const normalizePremios = (arr: any[]): any[] => {
            return (arr || []).map(r => ({
                condicion_minima: Number(r.condicion_minima ?? r.minimo ?? r.min ?? 0),
                condicion_maxima: Number(r.condicion_maxima ?? r.maximo ?? r.max ?? 0),
                valor_premio: Number(r.valor_premio ?? r.valor ?? 0),
                cantidad_ganadores: Number(r.cantidad_ganadores ?? r.cantidad ?? 0)
            })).sort((a, b) => {
                if (a.valor_premio !== b.valor_premio) return a.valor_premio - b.valor_premio;
                if (a.condicion_minima !== b.condicion_minima) return a.condicion_minima - b.condicion_minima;
                return a.cantidad_ganadores - b.cantidad_ganadores;
            });
        };
        const expectedPremios = normalizePremios(cfg.premios as any);
        const foundPremios = normalizePremios(dbRows as any);
        const status = JSON.stringify(expectedPremios) === JSON.stringify(foundPremios) ? 'OK' : 'ERROR';
        await writeJson(path.join(outDir, 'validacion_premios.json'), {
            promo: promoId,
            expected: expectedPremios,
            found: foundPremios,
            status
        });
    } else {
        await writeJson(path.join(outDir, 'validacion_premios.json'), {
            promo: promoId,
            status: 'SKIPPED',
            reason: 'No "premios" in JSON'
        });
    }
    // Validate etapas
    if (cfg.etapas) {
        // JSON config etapas can be an object keyed by etapa names or an array of objects
        let expectedNames: string[] = [];
        if (Array.isArray(cfg.etapas)) {
            // If etapas is an array of objects with 'nombre' or 'nombre_etapa'
            expectedNames = cfg.etapas
                .map((e: any) => String(e.nombre ?? e.nombre_etapa ?? '').trim())
                .filter(Boolean);
        } else if (typeof cfg.etapas === 'object') {
            expectedNames = Object.keys(cfg.etapas);
        }
        // Normalize expected names to uppercase for case‑insensitive comparison
        expectedNames = expectedNames.map(n => n.toUpperCase()).sort();
        const dbRows = await queryEtapas(Number(promoId));
        const foundNames = Array.from(
            new Set((dbRows || []).map((r: any) => String(r.nombre_etapa).toUpperCase()))
        ).sort();
        // Determine differences
        const missing = expectedNames.filter(name => !foundNames.includes(name));
        const extra = foundNames.filter(name => !expectedNames.includes(name));
        const status = missing.length === 0 && extra.length === 0 ? 'OK' : 'ERROR';
        await writeJson(path.join(outDir, 'validacion_etapas.json'), {
            promo: promoId,
            expected: expectedNames,
            found: foundNames,
            missing,
            extra,
            status
        });
    } else {
        await writeJson(path.join(outDir, 'validacion_etapas.json'), {
            promo: promoId,
            status: 'SKIPPED',
            reason: 'No "etapas" in JSON'
        });
    }

    // After performing aggregated validations for the promotion, also run
    // segment‑level validations if there are execution segments for this promo.
    await validateSegments(promoId, cfg);
}

/**
 * Runs validations per execution segment of a promotion. For each segment it
 * replicates the same validation logic as the aggregate functions but scoped
 * to the individual segment. A summary JSON file is produced that contains
 * one object per segment with the outcome of each validation category.
 *
 * @param promoId The promotion identifier as a string
 * @param cfg The configuration object loaded from Ejecucion_config.json
 */
export async function validateSegments(promoId: string, cfg: PromoConfig) {
    try {
        const outDir = outDirForPromo(promoId);
        // fetch all execution segments for this promotion
        const segments = await querySegmentos(Number(promoId));
        if (!segments || segments.length === 0) {
            // no segments found; nothing to validate
            return;
        }
        const results: any[] = [];
        // iterate each segment
        for (const seg of segments) {
            const segId = Number(seg.id_ejecucion_segmento);
            const segName = seg.nombre_segmento;
            const segResult: any = {
                segmento: segId,
                nombreSegmento: segName
            };
            // Multiplicador per segment
            if (typeof cfg.multiplicador === 'number') {
                const rows = await queryMultiplicadorSeg(segId);
                const values = (rows || []).map((r: any) => Number(r.valor_multiplicador));
                const unique = Array.from(new Set(values));
                segResult.multiplicador = {
                    expected: cfg.multiplicador,
                    found: unique,
                    status: unique.length === 1 && unique[0] === cfg.multiplicador ? 'OK' : 'ERROR'
                };
            } else {
                segResult.multiplicador = {
                    status: 'SKIPPED',
                    reason: 'No "multiplicador" in JSON'
                };
            }
            // Equivalencias per segment
            if (cfg.equivalencias) {
                const dbRows = await queryEquivalenciasSeg(segId);
                const normalizeConfig = (input: any): { min: number; max?: number; puntaje: number }[] => {
                    if (!input) return [];
                    const arr = Array.isArray(input) ? input : [input];
                    return arr.map((e: any) => ({
                        min: Number(e.minimo ?? e.min ?? e.condicion_minima ?? 0),
                        max: e.maximo !== undefined || e.max !== undefined ? Number(e.maximo ?? e.max) : undefined,
                        puntaje: Number(e.puntaje ?? e.valor_puntaje ?? 0)
                    }));
                };
                const normalizeRows = (rows: any[]): { min: number; max?: number; puntaje: number }[] => {
                    return (rows || []).map(r => ({
                        min: Number(r.condicion_minima),
                        max: r.condicion_maxima !== null && r.condicion_maxima !== undefined ? Number(r.condicion_maxima) : undefined,
                        puntaje: Number(r.valor_puntaje)
                    }));
                };
                const expectedEq = normalizeConfig(cfg.equivalencias);
                const foundEq = normalizeRows(dbRows);
                const sortFn = (a: any, b: any) => {
                    if (a.min !== b.min) return a.min - b.min;
                    const aMax = a.max === undefined ? Infinity : a.max;
                    const bMax = b.max === undefined ? Infinity : b.max;
                    if (aMax !== bMax) return aMax - bMax;
                    return a.puntaje - b.puntaje;
                };
                expectedEq.sort(sortFn);
                foundEq.sort(sortFn);
                segResult.equivalencias = {
                    expected: expectedEq,
                    found: foundEq,
                    status: JSON.stringify(expectedEq) === JSON.stringify(foundEq) ? 'OK' : 'ERROR'
                };
            } else {
                segResult.equivalencias = {
                    status: 'SKIPPED',
                    reason: 'No "equivalencias" in JSON'
                };
            }
            // Configuraciones per segment
            if (cfg.configuraciones && Object.keys(cfg.configuraciones).length > 0) {
                const rows = await queryConfiguracionesSeg(segId);
                const foundMap: Record<string, any> = {};
                for (const r of rows) {
                    const key = String(r.codigo_compuesto).toUpperCase();
                    foundMap[key] = r.valor_entero;
                }
                const diffs: Record<string, { expected: any; found: any }> = {};
                let allOk = true;
                for (const [k, v] of Object.entries(cfg.configuraciones)) {
                    const key = String(k).toUpperCase();
                    if (String(foundMap[key]) !== String(v)) {
                        diffs[key] = { expected: v, found: foundMap[key] };
                        allOk = false;
                    }
                }
                segResult.configuraciones = {
                    expected: cfg.configuraciones,
                    found: foundMap,
                    diffs,
                    status: allOk ? 'OK' : 'ERROR'
                };
            } else {
                segResult.configuraciones = {
                    status: 'SKIPPED',
                    reason: 'No "configuraciones" in JSON'
                };
            }
            // Premios per segment
            if (cfg.premios && Array.isArray(cfg.premios)) {
                const dbRows = await queryPremiosSeg(segId);
                const normalizePremios = (arr: any[]): any[] => {
                    return (arr || []).map(r => ({
                        condicion_minima: Number(r.condicion_minima ?? r.minimo ?? r.min ?? 0),
                        condicion_maxima: Number(r.condicion_maxima ?? r.maximo ?? r.max ?? 0),
                        valor_premio: Number(r.valor_premio ?? r.valor ?? 0),
                        cantidad_ganadores: Number(r.cantidad_ganadores ?? r.cantidad ?? 0)
                    })).sort((a, b) => {
                        if (a.valor_premio !== b.valor_premio) return a.valor_premio - b.valor_premio;
                        if (a.condicion_minima !== b.condicion_minima) return a.condicion_minima - b.condicion_minima;
                        return a.cantidad_ganadores - b.cantidad_ganadores;
                    });
                };
                const expectedPremios = normalizePremios(cfg.premios as any);
                const foundPremios = normalizePremios(dbRows as any);
                segResult.premios = {
                    expected: expectedPremios,
                    found: foundPremios,
                    status: JSON.stringify(expectedPremios) === JSON.stringify(foundPremios) ? 'OK' : 'ERROR'
                };
            } else {
                segResult.premios = {
                    status: 'SKIPPED',
                    reason: 'No "premios" in JSON'
                };
            }
            // Etapas per segment
            if (cfg.etapas) {
                let expectedNames: string[] = [];
                if (Array.isArray(cfg.etapas)) {
                    expectedNames = cfg.etapas
                        .map((e: any) => String(e.nombre ?? e.nombre_etapa ?? '').trim())
                        .filter(Boolean);
                } else if (typeof cfg.etapas === 'object') {
                    expectedNames = Object.keys(cfg.etapas);
                }
                expectedNames = expectedNames.map(n => n.toUpperCase()).sort();
                const dbRows = await queryEtapasSeg(segId);
                const foundNames = Array.from(
                    new Set((dbRows || []).map((r: any) => String(r.nombre_etapa).toUpperCase()))
                ).sort();
                const missing = expectedNames.filter(name => !foundNames.includes(name));
                const extra = foundNames.filter(name => !expectedNames.includes(name));
                segResult.etapas = {
                    expected: expectedNames,
                    found: foundNames,
                    missing,
                    extra,
                    status: missing.length === 0 && extra.length === 0 ? 'OK' : 'ERROR'
                };
            } else {
                segResult.etapas = {
                    status: 'SKIPPED',
                    reason: 'No "etapas" in JSON'
                };
            }
            results.push(segResult);
        }
        // Write combined segment validation results to a file
        await writeJson(path.join(outDir, 'validacion_segmentos.json'), results);
    } catch (err) {
        console.error('[validateSegments] Error validating segments for promo', promoId, err);
    }
}
export async function validateAll(promos ? : string[]) {
	const cfg = await loadEjecucionConfig();
	const list = promos && promos[0] !== 'all' ? promos : Object.keys(cfg);
	// log the list of promos that will be validated
	console.log('[validateAll] Promos to validate', list);
	for (const id of list) {
		await validatePromo(id, cfg[id]);
	}
}