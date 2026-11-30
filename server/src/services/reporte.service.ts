import { query } from '../config/db'

export interface Filtro {
  hospital?: number
  dpt?: number
  unidad?: number
  turno?: number
}

/**
 * Construye el WHERE opcional por hospital / departamento / unidad (y turno).
 * Requiere los alias h (hospital), d (departamento), u (unidad) y, para el
 * turno, t (turno). Equivale a los "Todos ..." de la app Java.
 */
function filtros(f: Filtro, usaTurno = false): { sql: string; params: unknown[] } {
  const params: unknown[] = []
  let sql = ''

  if (f.hospital) {
    params.push(f.hospital)
    sql += ` AND h.codhospital = $${params.length}`
  }

  if (f.dpt) {
    params.push(f.dpt)
    sql += ` AND d.coddpt = $${params.length}`
  }

  if (f.unidad) {
    params.push(f.unidad)
    sql += ` AND u.codunidad = $${params.length}`
  }

  if (usaTurno && f.turno) {
    params.push(f.turno)
    sql += ` AND t.numturno = $${params.length}`
  }

  return { sql, params }
}

/* 1. Listado de pacientes (alfabetico dentro de cada unidad) */
export async function listadoPacientes(f: Filtro) {
  const w = filtros(f)
  const { rows } = await query(
    `SELECT h.nombrehosp AS hospital, d.nombredpt AS departamento, u.nombreunidad AS unidad,
            u.codunidad, p.numhistclinica, p.nombrepac, p.nacimiento, p.direccion
     FROM paciente p
     JOIN unidad u ON p.codunidad = u.codunidad
     JOIN departamento d ON u.coddpt = d.coddpt
     JOIN hospital h ON d.codhospital = h.codhospital
     WHERE 1=1 ${w.sql}
     ORDER BY h.nombrehosp, d.nombredpt, u.nombreunidad, p.nombrepac`,
    w.params,
  )
  return rows
}

/* 2. Listado de medicos */
export async function listadoMedicos(f: Filtro) {
  const w = filtros(f)
  const { rows } = await query(
    `SELECT h.nombrehosp AS hospital, d.nombredpt AS departamento, u.nombreunidad AS unidad,
            u.codunidad, m.codmedico, m.nombremed, m.especialidad, m.numlicencia,
            m.telefono, m.experiencia
     FROM doctor m
     JOIN unidad u ON m.codunidad = u.codunidad
     JOIN departamento d ON u.coddpt = d.coddpt
     JOIN hospital h ON d.codhospital = h.codhospital
     WHERE 1=1 ${w.sql}
     ORDER BY h.nombrehosp, d.nombredpt, u.nombreunidad, m.nombremed`,
    w.params,
  )
  return rows
}

/* 3. Resumen por hospitales */
export async function resumenHospitales() {
  const { rows } = await query(
    `SELECT h.codhospital, h.nombrehosp,
            (SELECT COUNT(*) FROM departamento d WHERE d.codhospital = h.codhospital) AS departamentos,
            (SELECT COUNT(*) FROM unidad u JOIN departamento d ON u.coddpt = d.coddpt
              WHERE d.codhospital = h.codhospital) AS unidades,
            (SELECT COUNT(*) FROM doctor m JOIN unidad u ON m.codunidad = u.codunidad
              JOIN departamento d ON u.coddpt = d.coddpt
              WHERE d.codhospital = h.codhospital) AS medicos,
            (SELECT COUNT(*) FROM paciente p JOIN unidad u ON p.codunidad = u.codunidad
              JOIN departamento d ON u.coddpt = d.coddpt
              WHERE d.codhospital = h.codhospital) AS pacientes
     FROM hospital h
     ORDER BY h.nombrehosp`,
  )
  return rows
}

/* 4. Hospitales con mas de 100 pacientes (maximo 5) */
export async function hospitalesConMasPacientes() {
  const { rows } = await query(
    `SELECT h.codhospital, h.nombrehosp, COUNT(p.numhistclinica) AS pacientes
     FROM hospital h
     JOIN departamento d ON h.codhospital = d.codhospital
     JOIN unidad u ON d.coddpt = u.coddpt
     JOIN paciente p ON u.codunidad = p.codunidad
     GROUP BY h.codhospital, h.nombrehosp
     HAVING COUNT(p.numhistclinica) > 100
     ORDER BY pacientes DESC, h.nombrehosp
     LIMIT 5`,
  )
  return rows
}

/* 5. Informe durante las consultas */
export async function informeDuranteConsultas(f: Filtro) {
  const w = filtros(f, true)
  const { rows } = await query(
    `SELECT h.nombrehosp AS hospital, d.nombredpt AS departamento, u.nombreunidad AS unidad,
            u.codunidad, t.numturno, to_char(i.hora, 'HH24:MI') AS horainforme, i.fecha,
            i.numinforme, t.cantpacientes AS pacientesinicio,
            i.pacientesadmit, i.pacientesalta, i.pacientesregist,
            i.pacientesatendinf AS atendidosdesdeanterior,
            (SELECT COALESCE(SUM(i2.pacientesatendinf), 0) FROM informe i2
              WHERE i2.codunidad = i.codunidad AND i2.numturno = i.numturno
                AND i2.numinforme <= i.numinforme) AS atendidosdia
     FROM informe i
     JOIN turno t ON i.codunidad = t.codunidad AND i.numturno = t.numturno
     JOIN unidad u ON i.codunidad = u.codunidad
     JOIN departamento d ON u.coddpt = d.coddpt
     JOIN hospital h ON d.codhospital = h.codhospital
     WHERE 1=1 ${w.sql}
     ORDER BY u.nombreunidad, t.numturno, i.numinforme`,
    w.params,
  )
  return rows
}

/* 6. Pacientes que no fueron atendidos (unidades sin pendientes salen con total 0) */
export async function pacientesNoAtendidos(f: Filtro) {
  const w = filtros(f)
  const { rows } = await query(
    `SELECT h.nombrehosp AS hospital, d.nombredpt AS departamento, u.nombreunidad AS unidad,
            u.codunidad, p.numhistclinica, p.nombrepac, p.direccion, p.causa
     FROM unidad u
     JOIN departamento d ON u.coddpt = d.coddpt
     JOIN hospital h ON d.codhospital = h.codhospital
     LEFT JOIN paciente p ON p.codunidad = u.codunidad AND p.atendido = FALSE
     WHERE 1=1 ${w.sql}
     ORDER BY h.nombrehosp, d.nombredpt, u.nombreunidad, p.nombrepac`,
    w.params,
  )
  return rows
}

/*
 * 7. Resumen del proceso.
 * Cada causa de no atencion cae en UNA sola categoria (el Java usaba NOT ILIKE ANY,
 * que contaba como "otras causas" casi cualquier causa).
 */
export async function resumenProceso(f: Filtro) {
  const w = filtros(f, true)
  const { rows } = await query(
    `WITH causas AS (
       SELECT codunidad,
              COUNT(*) FILTER (WHERE cat = 'extranjero')   AS extranjero,
              COUNT(*) FILTER (WHERE cat = 'fuera')        AS fueraprovincia,
              COUNT(*) FILTER (WHERE cat = 'hospitalizado') AS hospitalizados,
              COUNT(*) FILTER (WHERE cat = 'otras')        AS otrascausas,
              COUNT(*) FILTER (WHERE cat = 'desconocida')  AS desconocida
       FROM (
         SELECT p.codunidad,
                CASE
                  WHEN p.causa IS NULL OR btrim(p.causa) = '' THEN 'desconocida'
                  WHEN p.causa ILIKE '%extranjero%' THEN 'extranjero'
                  WHEN p.causa ILIKE '%fuera de%provincia%' THEN 'fuera'
                  WHEN p.causa ILIKE '%hospitaliza%otra unidad%' THEN 'hospitalizado'
                  ELSE 'otras'
                END AS cat
         FROM paciente p
         WHERE p.atendido = FALSE
       ) x
       GROUP BY codunidad
     )
     SELECT h.nombrehosp AS hospital, d.nombredpt AS departamento, u.nombreunidad AS unidad,
            u.codunidad, t.numturno,
            COALESCE(to_char(MAX(i.hora), 'HH24:MI'), 'Sin informe') AS horainforme,
            t.cantpacientes AS inicio,
            t.pacientesatend AS atendidos,
            (t.cantpacientes + COALESCE(SUM(i.pacientesadmit), 0)) AS total,
            (CASE WHEN (t.cantpacientes + COALESCE(SUM(i.pacientesadmit), 0)) > 0
                  THEN ROUND(t.pacientesatend * 100.0 /
                       (t.cantpacientes + COALESCE(SUM(i.pacientesadmit), 0)), 2)
                  ELSE 0 END)::float8 AS porcentaje,
            (t.cantpacientes - t.pacientesatend) AS noatendidos,
            COALESCE(SUM(i.pacientesalta), 0) AS altas,
            COALESCE(c.extranjero, 0)     AS extranjero,
            COALESCE(c.fueraprovincia, 0) AS fueraprovincia,
            COALESCE(c.hospitalizados, 0) AS hospitalizados,
            COALESCE(c.otrascausas, 0)    AS otrascausas,
            COALESCE(c.desconocida, 0)    AS desconocida
     FROM turno t
     JOIN unidad u ON t.codunidad = u.codunidad
     JOIN departamento d ON u.coddpt = d.coddpt
     JOIN hospital h ON d.codhospital = h.codhospital
     LEFT JOIN informe i ON i.codunidad = t.codunidad AND i.numturno = t.numturno
     LEFT JOIN causas c ON c.codunidad = u.codunidad
     WHERE 1=1 ${w.sql}
     GROUP BY h.nombrehosp, d.nombredpt, u.nombreunidad, u.codunidad, t.codunidad, t.numturno,
              t.cantpacientes, t.pacientesatend,
              c.extranjero, c.fueraprovincia, c.hospitalizados, c.otrascausas, c.desconocida
     ORDER BY u.nombreunidad, t.numturno`,
    w.params,
  )
  return rows
}

/* 8. Unidades que deben revisar turnos (algun turno con menos del 80% atendido) */
export async function unidadesRevisarTurnos(f: Filtro) {
  const w = filtros(f)
  const { rows } = await query(
    `WITH unidades_revisar AS (
       SELECT DISTINCT codunidad FROM turno WHERE pacientesatend < 0.8 * cantpacientes
     ), totales_unidad AS (
       SELECT t.codunidad, SUM(t.cantpacientes) AS total_asignados, SUM(t.pacientesatend) AS total_atendidos
       FROM turno t JOIN unidades_revisar ur ON t.codunidad = ur.codunidad
       GROUP BY t.codunidad
     )
     SELECT h.nombrehosp AS hospital, d.nombredpt AS departamento, u.nombreunidad AS unidad,
            u.codunidad, tu.total_asignados AS totalpacientes,
            m.codmedico, m.nombremed AS medico,
            SUM(t.pacientesatend) AS atendidosmedico,
            COALESCE(ROUND(SUM(t.pacientesatend) * 100.0 / NULLIF(tu.total_atendidos, 0), 2), 0)::float8 AS porcentaje
     FROM turno t
     JOIN doctor m ON t.codmedico = m.codmedico
     JOIN unidad u ON t.codunidad = u.codunidad
     JOIN departamento d ON u.coddpt = d.coddpt
     JOIN hospital h ON d.codhospital = h.codhospital
     JOIN totales_unidad tu ON t.codunidad = tu.codunidad
     WHERE 1=1 ${w.sql}
     GROUP BY h.nombrehosp, d.nombredpt, u.nombreunidad, u.codunidad,
              tu.total_asignados, tu.total_atendidos, m.codmedico, m.nombremed
     ORDER BY u.nombreunidad, m.nombremed`,
    w.params,
  )
  return rows
}

/* 9. Resumen de consultas exitosas (unidades donde TODOS los turnos llegaron al 80%) */
export async function consultasExitosas(f: Filtro) {
  const w = filtros(f)
  const { rows } = await query(
    `WITH unidades_exitosas AS (
       SELECT codunidad FROM turno
       GROUP BY codunidad
       HAVING MIN(1.0 * pacientesatend / NULLIF(cantpacientes, 0)) >= 0.8
     ), totales_medico AS (
       SELECT t.codmedico, t.codunidad, SUM(t.pacientesatend) AS total_atendidos
       FROM turno t JOIN unidades_exitosas ue ON t.codunidad = ue.codunidad
       GROUP BY t.codmedico, t.codunidad
     )
     SELECT h.nombrehosp AS hospital, d.nombredpt AS departamento, u.nombreunidad AS unidad,
            u.codunidad, t.numturno, doc.nombremed AS medico,
            t.pacientesatend AS atendidosturno, tm.total_atendidos AS totalmedico
     FROM turno t
     JOIN unidades_exitosas ue ON t.codunidad = ue.codunidad
     JOIN doctor doc ON t.codmedico = doc.codmedico
     JOIN unidad u ON t.codunidad = u.codunidad
     JOIN departamento d ON u.coddpt = d.coddpt
     JOIN hospital h ON d.codhospital = h.codhospital
     JOIN totales_medico tm ON tm.codmedico = t.codmedico AND tm.codunidad = t.codunidad
     WHERE 1=1 ${w.sql}
     ORDER BY u.nombreunidad, t.numturno`,
    w.params,
  )
  return rows
}
