# Sistema de Gestión Hospitalaria

Versión web del proyecto de hospitales que hicimos en Java: pacientes, médicos, unidades, turnos y los
reportes de la orientación. El frontend es React con Vite, el backend es Express con TypeScript y los datos
están en PostgreSQL.

(English version: [README.md](README.md))

## Qué hace falta

- Node.js 20 o más nuevo (nosotros usamos 22)
- PostgreSQL 14 o más nuevo (nosotros usamos 16)
- psql o pgAdmin para ejecutar los scripts SQL

## Base de datos

Crea una base de datos vacía. El nombre tiene que coincidir con `PGDATABASE` en `server/.env`:

```bash
psql -U postgres -c 'CREATE DATABASE "Gestion-Hospitalaria";'
```

Después ejecuta los scripts de la carpeta `SQL Files`, en este orden:

```bash
psql -U postgres -d Gestion-Hospitalaria -f "SQL Files/GestionHospitalaria.sql"
psql -U postgres -d Gestion-Hospitalaria -f "SQL Files/Login-GestionHospitalaria.sql"
```

El primero crea las tablas, triggers y funciones. El segundo crea la tabla `Usuario` y dos cuentas de
prueba. En pgAdmin se hace igual abriendo cada archivo en el Query Tool.

También está `DatosPrueba.sql`, que llena la base con algunos hospitales, médicos, pacientes y turnos para
que los reportes tengan algo que mostrar. Úsalo solo para probar.

## Primer usuario

Hace falta al menos un administrador, si no, no vas a poder agregar nada. El script de login ya crea
`alex` / `150905` (admin) y `Juan` / `123` (usuario normal). Son solo de prueba, así que cambia las
contraseñas o bórralos antes de entregar el proyecto.

Si quieres tu propio admin, lo puedes insertar desde psql:

```sql
INSERT INTO Usuario (nombre, usuario, contrasena, admin)
VALUES ('Tu Nombre', 'admin', 'UnaClave1', TRUE);
```

o usar el script del backend, que guarda la contraseña ya cifrada:

```bash
cd server
npm run create-user -- admin "Tu Nombre" UnaClave1 --admin
```

Las contraseñas se guardan con bcrypt. Si una se inserta a mano en texto plano, se cifra la primera vez
que ese usuario inicia sesión. Para cifrarlas todas de una vez ejecuta `npm run hash-passwords` dentro de
`server`.

Ya dentro de la aplicación, los administradores pueden crear y eliminar usuarios desde Gestión > Usuarios.

## Configuración

Dentro de `server` hay un `.env.example`. Si todavía no tienes un `.env`, cópialo (ojo: si ya tienes uno,
copiar encima borra tu configuración):

```bash
cp .env.example .env
```

Después rellénalo:

- `PORT`: puerto del API, 4000 por defecto
- `CORS_ORIGIN`: donde corre el frontend, `http://localhost:5173`
- `PGHOST`, `PGPORT`, `PGUSER`, `PGPASSWORD`, `PGDATABASE`: tu conexión a PostgreSQL
- `JWT_SECRET`: cualquier texto largo y aleatorio, se usa para firmar las sesiones
- `JWT_EXPIRES_IN`: cuánto dura una sesión, por ejemplo `8h`

No subas este archivo a un repositorio, tiene la contraseña de tu base de datos. Si lo cambias con el
servidor encendido, reinícialo para que tome los cambios.

## Ejecutarlo

Hacen falta dos terminales. En la primera, el backend:

```bash
cd server
npm install
npm run dev
```

Debe mostrar `Servidor escuchando en http://localhost:4000`. Puedes comprobar la conexión con la base de
datos en http://localhost:4000/api/health, tiene que decir `connected`.

En la segunda, el frontend, desde la raíz del proyecto:

```bash
npm install
npm run dev
```

Abre http://localhost:5173 e inicia sesión.

Si tu API no está en `http://localhost:4000/api`, crea un archivo `.env` en la raíz del proyecto con
`VITE_API_URL=http://tu-servidor:puerto/api`.

## Compilar

```bash
npm run build          # frontend, sale en dist/

cd server
npm run build          # backend, sale en server/dist/
npm start
```

Otros scripts: `npm run lint` en la raíz y `npm run typecheck` en `server`.

## Roles

Los administradores pueden agregar, editar y eliminar todo (pacientes, médicos, hospitales,
departamentos, unidades, turnos, usuarios e informes generados). Los usuarios normales pueden ver los
listados y reportes, atender pacientes y generar informes. Esto se comprueba en el backend, no solo
escondiendo botones.

Un admin no puede eliminar su propia cuenta ni cambiarse el rol, y siempre tiene que quedar al menos un
admin. Si se elimina una cuenta o se cambia un rol, el cambio se aplica enseguida.

## Validaciones

Los formularios no dejan escribir caracteres que no estén permitidos, y el backend vuelve a comprobar todo.

- Nombres de personas: letras, espacios y algunos signos (' . -), sin números, de 3 a 60 caracteres
- Teléfono: solo dígitos, 7 u 8
- Años de experiencia: número entero de 0 a 60
- Pacientes asignados a un turno: entero de 1 a 100 (los atendidos empiezan en 0)
- Fecha de nacimiento: una fecha real, que no sea futura, y el paciente debe tener entre 16 y 120 años
- Usuarios: letras, números y . - _, de 3 a 30 caracteres. Contraseñas: de 6 a 72 caracteres

Otras reglas vienen de la orientación: los nombres de hospitales, departamentos y unidades no se pueden
repetir, una unidad no puede tener más de 10 médicos, un turno solo se le puede dar a un médico de su
misma unidad, y al eliminar un turno se eliminan sus informes.

Los límites están en `src/utils/validaciones.js` y `server/src/utils/validators.ts`. Si cambias uno,
cambia el otro.

## Reportes

Están en el menú Reportes y se actualizan solos al cambiar los filtros de Hospital, Departamento, Unidad o
Turno.

1. Listado de pacientes
2. Listado de médicos
3. Resumen por hospitales
4. Hospitales con más de 100 pacientes (los 5 primeros)
5. Informe durante las consultas
6. Pacientes que no fueron atendidos
7. Resumen del proceso
8. Unidades que deben revisar turnos (algún turno por debajo del 80%)
9. Consultas exitosas

Atender pacientes y generar informes está en el menú Generar.

## Si algo falla

- `password authentication failed` al arrancar el backend: el `PGUSER` o el `PGPASSWORD` de `server/.env`
  están mal, o el `.env` se sobrescribió con el de ejemplo.
- `database "Gestion-Hospitalaria" does not exist`: no se creó la base de datos, o `PGDATABASE` tiene otro
  nombre.
- El login siempre dice que el usuario o la contraseña son incorrectos: ese usuario no está en la tabla
  `Usuario`.
- "Demasiados intentos fallidos": 5 intentos seguidos con contraseña incorrecta bloquean a ese usuario 15
  minutos. Espera o reinicia el backend.
- Error de CORS en el navegador: `CORS_ORIGIN` no coincide con la dirección desde la que abriste el
  frontend.
- La aplicación te manda sola al login: la sesión expiró o la cuenta fue eliminada.

## Autores

Alexandro Valdés Piñeda, Xavier Ramírez Hernández, Kevin de la Cruz Pérez y Javier Fuentes.
