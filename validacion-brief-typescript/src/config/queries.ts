export const queries = {
  multiplicador: (schema: string) => `
    SELECT e.id_ejecucion_segmento, e.id_promocion, e.id_premio,
           e.id_calendario_multiplicador, e.id_equivalencia_Puntaje,
           e.nombre_segmento, m.valor_multiplicador,
           m.fecha_hora_inicio, m.fecha_hora_fin
    FROM [bd_promocion_ejecucion].[sch_promocion].[trx_ejecucion_segmento] e
    JOIN [bd_promocion_ejecucion].[sch_configuracion].[cfg_cronograma_multiplicador] m
      ON e.id_calendario_multiplicador = m.id_calendario
    WHERE e.id_promocion = @idPromocion;
  `,

  equivalencias: (schema: string) => `
    SELECT e.id_ejecucion_segmento, e.id_promocion, e.id_equivalencia_Puntaje,
           e.nombre_segmento, eq.condicion_minima, eq.condicion_maxima, eq.valor_puntaje
    FROM [bd_promocion_ejecucion].[sch_promocion].[trx_ejecucion_segmento] e
    JOIN [bd_promocion_ejecucion].[sch_configuracion].[cfg_Equivalencia_Puntaje_Detalle] eq
      ON e.id_equivalencia_Puntaje = eq.id_equivalencia_puntaje
    WHERE e.id_promocion = @idPromocion;
  `,

  configuraciones: (schema: string) => `
    SELECT e.id_ejecucion_segmento, e.id_promocion, e.nombre_segmento,
           cf.id_configuracion_detalle, cf.codigo_compuesto,
           cf.nombre, cf.valor_entero
    FROM [bd_promocion_ejecucion].[sch_promocion].[trx_ejecucion_segmento] e
    JOIN [bd_promocion_ejecucion].[sch_configuracion].[cfg_configuracion_detalle] cf
      ON e.id_configuracion = cf.id_configuracion
    WHERE e.id_promocion = @idPromocion;
  `,

  premios: (schema: string) => `
    SELECT e.id_ejecucion_segmento, e.id_promocion, e.id_premio,
           p.condicion_minima, p.condicion_maxima, p.valor_premio, p.cantidad_ganadores
    FROM [bd_promocion_ejecucion].[sch_promocion].[trx_ejecucion_segmento] e
    JOIN [bd_promocion_ejecucion].[sch_configuracion].[cfg_premio_detalle] p
      ON e.id_premio = p.id_premio
    WHERE e.id_promocion = @idPromocion
    ORDER BY p.valor_premio;
  `,

  etapas: (schema: string) => `
    SELECT e.id_ejecucion_segmento, e.id_promocion,
           et.fecha_inicio, et.fecha_fin, et.nombre_etapa
    FROM [bd_promocion_ejecucion].[sch_promocion].[trx_ejecucion_segmento] e
    JOIN [bd_promocion_ejecucion].[sch_configuracion].[cfg_etapa] et
      ON e.id_ejecucion_segmento = et.id_ejecucion_segmento
    WHERE e.id_promocion = @idPromocion
    ORDER BY et.fecha_inicio ASC;
  `,

  // Retrieve all segments for a given promotion
  segmentos: (schema: string) => `
    SELECT id_ejecucion_segmento, nombre_segmento
    FROM [bd_promocion_ejecucion].[sch_promocion].[trx_ejecucion_segmento]
    WHERE id_promocion = @idPromocion
    and fecha_inicio <= GETDATE()
    AND fecha_fin >= GETDATE()
  `,

  // Segment-level multiplicador query (filter by id_ejecucion_segmento)
  multiplicadorSeg: (schema: string) => `
    SELECT e.id_ejecucion_segmento, e.id_promocion, e.id_premio,
           e.id_calendario_multiplicador, e.id_equivalencia_Puntaje,
           e.nombre_segmento, m.valor_multiplicador,
           m.fecha_hora_inicio, m.fecha_hora_fin
    FROM [bd_promocion_ejecucion].[sch_promocion].[trx_ejecucion_segmento] e
    JOIN [bd_promocion_ejecucion].[sch_configuracion].[cfg_cronograma_multiplicador] m
      ON e.id_calendario_multiplicador = m.id_calendario
    WHERE e.id_ejecucion_segmento = @idSegmento;
  `,

  // Segment-level equivalencias query (filter by id_ejecucion_segmento)
  equivalenciasSeg: (schema: string) => `
    SELECT e.id_ejecucion_segmento, e.id_promocion, e.id_equivalencia_Puntaje,
           e.nombre_segmento, eq.condicion_minima, eq.condicion_maxima, eq.valor_puntaje
    FROM [bd_promocion_ejecucion].[sch_promocion].[trx_ejecucion_segmento] e
    JOIN [bd_promocion_ejecucion].[sch_configuracion].[cfg_Equivalencia_Puntaje_Detalle] eq
      ON e.id_equivalencia_Puntaje = eq.id_equivalencia_puntaje
    WHERE e.id_ejecucion_segmento = @idSegmento;
  `,

  // Segment-level configuraciones query (filter by id_ejecucion_segmento)
  configuracionesSeg: (schema: string) => `
    SELECT e.id_ejecucion_segmento, e.id_promocion, e.nombre_segmento,
           cf.id_configuracion_detalle, cf.codigo_compuesto,
           cf.nombre, cf.valor_entero
    FROM [bd_promocion_ejecucion].[sch_promocion].[trx_ejecucion_segmento] e
    JOIN [bd_promocion_ejecucion].[sch_configuracion].[cfg_configuracion_detalle] cf
      ON e.id_configuracion = cf.id_configuracion
    WHERE e.id_ejecucion_segmento = @idSegmento;
  `,

  // Segment-level premios query (filter by id_ejecucion_segmento)
  premiosSeg: (schema: string) => `
    SELECT e.id_ejecucion_segmento, e.id_promocion, e.id_premio,
           p.condicion_minima, p.condicion_maxima, p.valor_premio, p.cantidad_ganadores
    FROM [bd_promocion_ejecucion].[sch_promocion].[trx_ejecucion_segmento] e
    JOIN [bd_promocion_ejecucion].[sch_configuracion].[cfg_premio_detalle] p
      ON e.id_premio = p.id_premio
    WHERE e.id_ejecucion_segmento = @idSegmento
    ORDER BY p.valor_premio;
  `,

  // Segment-level etapas query (filter by id_ejecucion_segmento)
  etapasSeg: (schema: string) => `
    SELECT e.id_ejecucion_segmento, e.id_promocion,
           et.fecha_inicio, et.fecha_fin, et.nombre_etapa
    FROM [bd_promocion_ejecucion].[sch_promocion].[trx_ejecucion_segmento] e
    JOIN [bd_promocion_ejecucion].[sch_configuracion].[cfg_etapa] et
      ON e.id_ejecucion_segmento = et.id_ejecucion_segmento
    WHERE e.id_ejecucion_segmento = @idSegmento
    ORDER BY et.fecha_inicio ASC;
  `,

  fechasMesas: (schema: string) => `
    SELECT TOP (1000) [id],
           [id_torneo],
           [nombre_promocion],
           [fecha_inicio_torneo] AS inicio,
           [fecha_fin_torneo]   AS fin
    FROM [Mesas].[dbo].[s_torneo_mesas.configuracion]
    WHERE fecha_inicio_torneo >= GETDATE()
      AND id_torneo = 1;
  `
};
