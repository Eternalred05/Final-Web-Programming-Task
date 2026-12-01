# Hospital Management System

Web version of our hospital project from the Java course: patients, doctors, units, shifts and the
reports from the assignment. The frontend is React with Vite, the backend is Express with TypeScript and
the data lives in PostgreSQL.

(Versión en español: [README.es.md](README.es.md))

## What you need

- Node.js 20 or newer (we used 22)
- PostgreSQL 14 or newer (we used 16)
- psql or pgAdmin to run the SQL scripts

## Database

Create an empty database. The name has to match `PGDATABASE` in `server/.env`:

```bash
psql -U postgres -c 'CREATE DATABASE "Gestion-Hospitalaria";'
```

Then run the scripts from the `SQL Files` folder, in this order:

```bash
psql -U postgres -d Gestion-Hospitalaria -f "SQL Files/GestionHospitalaria.sql"
psql -U postgres -d Gestion-Hospitalaria -f "SQL Files/Login-GestionHospitalaria.sql"
```

The first one creates the tables, triggers and functions. The second one creates the `Usuario` table and
two test accounts. In pgAdmin you can do the same by opening each file in the Query Tool.

There is also `DatosPrueba.sql`, which fills the database with some hospitals, doctors, patients and shifts
so the reports have something to show. Only use it for testing.

## First user

You need at least one administrator or you won't be able to add anything. The login script already creates
`alex` / `150905` (admin) and `Juan` / `123` (normal user). They are only for testing, so change the
passwords or delete them before handing the project in.

If you want your own admin, you can insert it from psql:

```sql
INSERT INTO Usuario (nombre, usuario, contrasena, admin)
VALUES ('Your Name', 'admin', 'SomePassword1', TRUE);
```

or use the script in the backend, which saves the password already hashed:

```bash
cd server
npm run create-user -- admin "Your Name" SomePassword1 --admin
```

Passwords are stored with bcrypt. If one is inserted by hand in plain text, it gets hashed the first time
that user logs in. To hash all of them at once run `npm run hash-passwords` inside `server`.

Once you are in, admins can create and delete users from Gestión > Usuarios.

## Configuration

Inside `server` there is a `.env.example`. If you don't have a `.env` yet, copy it (careful: if you
already have one, copying over it will erase your settings):

```bash
cp .env.example .env
```

Then fill it in:

- `PORT`: port for the API, 4000 by default
- `CORS_ORIGIN`: where the frontend runs, `http://localhost:5173`
- `PGHOST`, `PGPORT`, `PGUSER`, `PGPASSWORD`, `PGDATABASE`: your PostgreSQL connection
- `JWT_SECRET`: any long random text, used to sign the sessions
- `JWT_EXPIRES_IN`: how long a session lasts, for example `8h`

Don't upload this file to a repository, it has your database password. If you edit it while the server is
running, restart the server so it picks up the change.

## Running it

You need two terminals. In the first one, the backend:

```bash
cd server
npm install
npm run dev
```

It should print `Servidor escuchando en http://localhost:4000`. You can check the database connection at
http://localhost:4000/api/health, it has to say `connected`.

In the second one, the frontend, from the project root:

```bash
npm install
npm run dev
```

Open http://localhost:5173 and log in.

If your API is not at `http://localhost:4000/api`, create a `.env` file in the project root with
`VITE_API_URL=http://your-server:port/api`.

## Building

```bash
npm run build          # frontend, output in dist/

cd server
npm run build          # backend, output in server/dist/
npm start
```

Other scripts: `npm run lint` in the root, `npm run typecheck` in `server`.

## Roles

Administrators can add, edit and delete everything (patients, doctors, hospitals, departments, units,
shifts, users and generated reports). Normal users can look at the lists and reports, attend patients and
generate reports. This is checked in the backend, not only by hiding buttons.

An admin can't delete their own account or change their own role, and there always has to be at least one
admin left. If someone's account is deleted or their role changes, it takes effect right away.

## Validations

The forms don't let you type characters that aren't allowed, and the backend checks everything again.

- Names of people: letters, spaces and a few signs (' . -), no numbers, 3 to 60 characters
- Phone: digits only, 7 or 8
- Years of experience: whole number from 0 to 60
- Patients assigned to a shift: whole number from 1 to 100 (attended patients start at 0)
- Birth date: a real date, not in the future, and the patient has to be between 16 and 120 years old
- Usernames: letters, numbers and . - _, 3 to 30 characters. Passwords: 6 to 72 characters

Other rules come from the assignment: names of hospitals, departments and units can't repeat, a unit can't
have more than 10 doctors, a shift can only go to a doctor from its own unit, and deleting a shift deletes
its reports.

The limits are in `src/utils/validaciones.js` and `server/src/utils/validators.ts`. If you change one,
change the other.

## Reports

They are in the "Reportes" menu and refresh by themselves when you change the Hospital, Department, Unit or
Shift filters.

1. Patient list
2. Doctor list
3. Summary by hospital
4. Hospitals with more than 100 patients (top 5)
5. Report during consultations
6. Patients not attended
7. Process summary
8. Units that have to review shifts (any shift under 80%)
9. Successful consultations

Attending patients and generating a report are in the "Generar" menu.

## If something fails

- `password authentication failed` when the backend starts: the `PGUSER` or `PGPASSWORD` in `server/.env`
  are wrong, or the `.env` was overwritten with the example one.
- `database "Gestion-Hospitalaria" does not exist`: the database wasn't created, or `PGDATABASE` has a
  different name.
- Login always says the user or password is wrong: that user isn't in the `Usuario` table.
- "Demasiados intentos fallidos": 5 wrong logins in a row block that user for 15 minutes. Wait, or restart
  the backend.
- CORS error in the browser: `CORS_ORIGIN` doesn't match the address you opened the frontend from.
- The app sends you back to the login by itself: the session expired or the account was deleted.

## Authors

Alexandro Valdés Piñeda, Xavier Ramírez Hernández, Kevin de la Cruz Pérez and Javier Fuentes.
