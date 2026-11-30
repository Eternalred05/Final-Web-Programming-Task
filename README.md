# Mi Hospital — Hospital Management System

A web application to manage hospitals, departments, units, doctors, patients, shifts, and consultation
reports. It is the web version of the Java project: same reports and business rules.

- **Frontend:** React 19 + Vite (project root, code in `src/`)
- **Backend:** Node.js + Express 5 + TypeScript (`server/` folder)
- **Database:** PostgreSQL (scripts in `SQL Files/`)
- **Security:** bcrypt-hashed passwords, JWT sessions, Administrator / User roles

---

## 1. Requirements

| Tool | Recommended version | Purpose |
|---|---|---|
| [Node.js](https://nodejs.org) | 20 or higher (tested with 22) | Run and build the frontend and backend |
| npm | 10 or higher (bundled with Node) | Install dependencies |
| [PostgreSQL](https://www.postgresql.org/download/) | 14 or higher (tested with 16) | Database |
| `psql` or pgAdmin | any | Run the SQL scripts and create the first user |

Nothing else is needed to build: TypeScript, Vite, and everything else is installed by `npm install`.

---

## 2. Database (PostgreSQL)

### 2.1 Create the database

The name must match `PGDATABASE` in the `.env` file (default: `Gestion-Hospitalaria`).

```bash
psql -U postgres -c 'CREATE DATABASE "Gestion-Hospitalaria";'
```

(In pgAdmin: right-click *Databases* → *Create* → *Database…* → name it `Gestion-Hospitalaria`.)

### 2.2 Create the tables, triggers, and functions

Run the scripts **in this order**, against that database:

```bash
psql -U postgres -d Gestion-Hospitalaria -f "SQL Files/GestionHospitalaria.sql"
psql -U postgres -d Gestion-Hospitalaria -f "SQL Files/Login-GestionHospitalaria.sql"
```

1. `GestionHospitalaria.sql`: tables (with `SERIAL` keys), constraints, triggers (minimum patient age,
   maximum of 10 doctors per unit…), and functions.
2. `Login-GestionHospitalaria.sql`: the `Usuario` table and two test users.

(In pgAdmin: *Query Tool* → open each file → *Execute*.)

### 2.3 Sample data (optional)

```bash
psql -U postgres -d Gestion-Hospitalaria -f "SQL Files/DatosPrueba.sql"
```

Loads 3 hospitals, 6 units, 18 doctors, 170 patients, and 11 shifts (one hospital has more than 100
patients). Useful to see every report with data. **Do not run it on a real database.**

### 2.4 At least one administrator user must exist

Without an administrator, nobody can manage anything. There are three ways to get the first one:

**a) Use the one created by `Login-GestionHospitalaria.sql`** — user `alex`, password `150905`
(administrator) and `Juan` / `123` (regular user). They are for testing only: **change their passwords**
from the *Users* screen or delete them.

**b) Create it from `psql`/pgAdmin** (the password is typed in plain text and is hashed automatically
on first login):

```sql
INSERT INTO Usuario (nombre, usuario, contrasena, admin)
VALUES ('Full Name', 'admin', 'AStrongPassword1', TRUE);
```

**c) Create it with the backend script** (the password is stored already hashed and is never saved in
plain text):

```bash
cd server
npm run create-user -- admin "Full Name" AStrongPassword1 --admin
```

Afterwards, from the application itself (menu **Management → Users**), an administrator can create more
users, choose their role, change passwords, and delete them.

> If some passwords are still in plain text (for example the test ones), they can all be hashed at once
> with `cd server && npm run hash-passwords`. They are also hashed automatically the first time each user
> logs in.

---

## 3. Backend configuration

```bash
cd server
cp .env.example .env        # on Windows: copy .env.example .env
```

Edit `server/.env`:

| Variable | Description | Example |
|---|---|---|
| `PORT` | API port | `4000` |
| `CORS_ORIGIN` | URL the frontend is served from | `http://localhost:5173` |
| `PGHOST`, `PGPORT` | PostgreSQL host and port | `localhost`, `5432` |
| `PGUSER`, `PGPASSWORD` | PostgreSQL user and password | `postgres`, `your_password` |
| `PGDATABASE` | Database name | `Gestion-Hospitalaria` |
| `JWT_SECRET` | Key used to sign sessions. **Use a long, random one** | (32+ characters) |
| `JWT_EXPIRES_IN` | Session duration | `8h` |

> `server/.env` contains secrets: **do not commit it to a repository or share it.**

---

## 4. Run the project (development)

You need **two terminals**.

**Terminal 1 — backend** (http://localhost:4000):

```bash
cd server
npm install
npm run dev
```

It should print `Servidor escuchando en http://localhost:4000`. Check the database connection at
http://localhost:4000/api/health (it should say `"database":"connected"`).

**Terminal 2 — frontend** (http://localhost:5173):

```bash
# from the project root folder
npm install
npm run dev
```

Open http://localhost:5173 and log in.

If the API is not at `http://localhost:4000/api`, create a `.env` file in the root folder with
`VITE_API_URL=http://your-server:port/api`.

---

## 5. Build for production

```bash
# Frontend -> dist/ folder
npm run build

# Backend -> server/dist/ folder
cd server
npm run build
npm start
```

Other useful commands:

| Command | Where | What it does |
|---|---|---|
| `npm run lint` | root | Lints the frontend code |
| `npm run typecheck` | `server/` | Checks the TypeScript types |
| `npm run create-user -- user "Name" password [--admin]` | `server/` | Creates a user with a hashed password |
| `npm run hash-passwords` | `server/` | Hashes any passwords still stored in plain text |

In production, serve everything over **HTTPS**: without it, the password travels unencrypted over the
network at login.

---

## 6. Roles and permissions

| Action | Administrator | User |
|---|:-:|:-:|
| View lists and all reports | ✔ | ✔ |
| Attend patients / record causes | ✔ | ✔ |
| Generate reports (informes) | ✔ | ✔ |
| Add, edit, and delete (patients, doctors, hospitals, departments, units, shifts) | ✔ | ✘ |
| Delete generated reports (from report 5) | ✔ | ✘ |
| Manage users | ✔ | ✘ |

This is enforced **on the server** (not just by hiding buttons). User-management safeguards: an
administrator **cannot delete their own account or remove their own role**, and at least one administrator
must always remain. If a user is deleted or has their role changed, the change takes effect immediately.

---

## 7. Validation rules and limits

Validated in the form (disallowed characters cannot be typed) and again on the server.

| Field | Rule |
|---|---|
| Person names (doctor, patient, user) | Letters, spaces, `'`, `.` and `-` only · 3 to 60 characters · **no numbers or symbols** |
| Hospital / department / unit | Letters, numbers, and basic punctuation · up to 80 / 60 / 60 characters |
| Location · Address · Cause | Letters, numbers, and basic punctuation · up to 80 · 100 · 100 characters |
| Phone number | **Digits only**, 7 or 8 digits |
| Specialty | Letters and spaces only · 3 to 50 characters |
| License no. / Medical record no. | Letters, numbers, and hyphen · up to 20 characters |
| Years of experience | **Integer** between 0 and 60 |
| Patients assigned to a shift | **Integer** between 1 and 100 (attended patients start at 0 and increase as patients are attended) |
| Shift number | Integer between 1 and 99 |
| Discharges / admissions of a report | Integer between 0 and 100 |
| Date of birth | Real date, **not in the future**, age between **16 and 120 years** |
| Username (login) | Letters, numbers, `.`, `-`, `_` · 3 to 30 characters |
| Password | 6 to 72 characters |

Business rules (also enforced in the database): shift/unit/department/hospital names cannot be duplicated,
no unit may have more than 10 doctors, and the doctor of a shift must belong to the shift's unit. Deleting a
shift also deletes all of its reports.

The limits are defined in one place per layer: `src/utils/validaciones.js` (frontend) and
`server/src/utils/validators.ts` (backend). If you change one, change the other.

---

## 8. Reports

**Reports** menu (they refresh automatically when you change the Hospital → Department → Unit → Shift
filters):

1. Patient list · 2. Doctor list · 3. Summary by hospital · 4. Hospitals with more than 100 patients (max. 5) ·
5. Report during consultations · 6. Patients not attended · 7. Process summary ·
8. Units that must review shifts (any shift below 80 %) · 9. Successful consultations summary.

**Generate** menu: *Attend patient* and *Generate report*.

---

## 9. Troubleshooting

| Symptom | Likely cause |
|---|---|
| `password authentication failed` when starting the backend | Wrong `PGUSER` / `PGPASSWORD` in `server/.env` |
| `database "Gestion-Hospitalaria" does not exist` | The database was not created (step 2.1) or `PGDATABASE` does not match |
| Login always says "Usuario o contraseña incorrectos" | The user does not exist in the `Usuario` table (step 2.4) |
| "Demasiados intentos fallidos" (too many failed attempts) | 5 failed logins in a row: wait 15 minutes or restart the backend |
| CORS error in the browser console | `CORS_ORIGIN` does not match the frontend URL |
| The screen sends you back to the login by itself | The session expired (`JWT_EXPIRES_IN`) or the account was deleted |

---

## 10. Developers

- Alexandro Valdés Piñeda
- Xavier Ramírez Hernández
- Kevin de la Cruz Pérez
- Javier Fuentes