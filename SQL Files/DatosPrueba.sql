-- Datos de prueba OPCIONALES (solo INSERTs; no modifica el esquema).
-- Ejecutar despues de GestionHospitalaria.sql. Sirven para probar los reportes,
-- incluido el de "hospitales con mas de 100 pacientes".

INSERT INTO Hospital (nombreHosp) VALUES
  ('Hospital General'), ('Hospital Pediátrico'), ('Clínica Norte');

INSERT INTO Departamento (nombreDpt, codHospital) VALUES
  ('Cirugía', 1), ('Medicina Interna', 1),
  ('Pediatría', 2), ('Urgencias', 2),
  ('Cardiología', 3);

INSERT INTO Unidad (nombreUnidad, ubicacion, codDpt) VALUES
  ('Cirugía General', 'Ala A, piso 1', 1),
  ('Cirugía Ortopédica', 'Ala A, piso 2', 1),
  ('Medicina Interna 1', 'Ala B, piso 1', 2),
  ('Pediatría Clínica', 'Ala C, piso 1', 3),
  ('Urgencias Pediátricas', 'Planta baja', 4),
  ('Cardiología Clínica', 'Edificio único, piso 1', 5);

-- 3 médicos por unidad (nombres sin números; teléfonos de 8 dígitos)
INSERT INTO Doctor (nombreMed, telefono, especialidad, numLicencia, experiencia, codUnidad)
SELECT 'Dr. ' || (ARRAY['Pérez','Gómez','Ruiz','Soto','Vega','Luna','Mora','Rey','Paz','Cruz','Ortiz','Silva','Rojas','Nieto','Lara','Cano','Gil','Ibarra'])[((u.codUnidad-1)*3 + n)],
       '5550' || LPAD((u.codUnidad*10 + n)::text, 4, '0'),
       (ARRAY['Cirugía','Ortopedia','Medicina Interna','Pediatría','Urgencias','Cardiología'])[u.codUnidad],
       'LIC-' || u.codUnidad || '-' || n,
       3 + n * 4,
       u.codUnidad
FROM Unidad u, generate_series(1,3) n;

-- Pacientes: la unidad 1 (Hospital General) tiene 110 para superar el umbral de 100
INSERT INTO Paciente (codUnidad, numHistClinica, nombrePac, direccion, nacimiento)
SELECT 1, 'H1-' || LPAD(g::text, 4, '0'), (ARRAY['Ana','Luis','María','Carlos','Elena','Jorge','Laura','Pedro','Sofía','Raúl'])[g % 10 + 1] || ' ' || (ARRAY['García','López','Martínez','Rodríguez','Hernández','Díaz','Torres','Ramos','Flores','Castro','Reyes','Morales'])[g % 12 + 1],
       'Calle ' || g || ' #' || (g % 50 + 1), DATE '1960-01-01' + (g * 97 % 15000)
FROM generate_series(1,110) g;

INSERT INTO Paciente (codUnidad, numHistClinica, nombrePac, direccion, nacimiento)
SELECT u.codUnidad, 'H' || u.codUnidad || '-' || LPAD(g::text, 4, '0'),
       (ARRAY['Ana','Luis','María','Carlos','Elena','Jorge','Laura','Pedro','Sofía','Raúl'])[(g + u.codUnidad) % 10 + 1] || ' ' || (ARRAY['García','López','Martínez','Rodríguez','Hernández','Díaz','Torres','Ramos','Flores','Castro','Reyes','Morales'])[(g * 3 + u.codUnidad) % 12 + 1],
       'Avenida ' || g || ' #' || (g % 30 + 1), DATE '1970-01-01' + (g * 131 % 14000)
FROM Unidad u, generate_series(1,12) g
WHERE u.codUnidad <> 1;

-- Turnos: unidades 2, 3 y 4 con todos los turnos >= 80 % (exitosas); 1, 5 y 6 con algún turno < 80 %.
-- La última columna es el nº de médico DENTRO de la unidad (1 a 3), para que el turno
-- siempre tenga un médico de su propia unidad.
INSERT INTO Turno (codUnidad, numTurno, cantPacientes, pacientesAtend, codMedico)
SELECT v.u, v.t, v.c, v.a, d.codMedico
FROM (VALUES
  (1, 1, 20, 10, 1), (1, 2, 20, 18, 2),
  (2, 1, 10, 9, 1),  (2, 2, 10, 10, 2),
  (3, 1, 10, 8, 1),  (3, 2, 10, 9, 2),
  (4, 1, 10, 9, 1),  (4, 2, 10, 8, 2),
  (5, 1, 10, 5, 1),
  (6, 1, 10, 7, 1),  (6, 2, 10, 9, 2)
) AS v(u, t, c, a, m)
JOIN (
  SELECT codMedico, codUnidad,
         ROW_NUMBER() OVER (PARTITION BY codUnidad ORDER BY codMedico) AS rn
  FROM Doctor
) d ON d.codUnidad = v.u AND d.rn = v.m;
