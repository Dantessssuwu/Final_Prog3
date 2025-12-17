# Final Prog3 – Garden (Spotify-like App)

Aplicación full-stack con **NestJS + Prisma + MongoDB** en el backend y **React + Vite** en el frontend. Incluye CRUD con filtros, baja lógica, playlists, autenticación (login/registro con roles), reproductor simulado y pruebas unitarias + E2E.

## Requisitos

- Node 18+
- MongoDB (local o remoto) – define `DATABASE_URL`

## Backend (NestJS + Prisma + MongoDB)

```bash
cd backend
npm install          # si hay bloqueo EBUSY, reintentar
npx prisma generate
npm run start:dev    # usa DATABASE_URL y JWT_SECRET (ver .env.example)
```

Semilla (datos de la captura + admin):

```bash
npm run seed
```

Endpoints clave:
- `POST /auth/register` / `POST /auth/login` – devuelve `access_token` y rol.
- `GET /songs?artist=&title=` – listado filtrado, solo canciones activas.
- `POST /songs` (admin) – crear `{ title, artist, duration, genre, album?, year?, releaseDate?, releaseTime?, description?, contactEmail? }`.
- `PATCH /songs/:id` (admin) – editar.
- `DELETE /songs/:id` (admin) – baja lógica (`active=false`).
- `GET /playlists` – listar playlists con sus canciones.
- `POST /playlists` (auth) – crear playlist.
- `POST /playlists/:id/songs/:songId` (auth) – agregar canción.
- `POST /playlists/:id/songs/:songId/remove` (auth) – quitar canción.
- `DELETE /playlists/:id` (auth) – eliminar playlist completa.

Pruebas backend:

```bash
npm test         # unit (filtros canciones con Prisma mock)
npm run test:e2e # usa Mongo in-memory server
```

## Frontend (React + Vite)

```bash
cd frontend
npm install
npm run dev         # http://localhost:5173
```

Variables:
- `VITE_API_URL` para apuntar al backend (default `http://localhost:3000`).

Características:
- Login/registro con guardado de token; acciones admin (crear/editar/ocultar) solo visibles para rol `admin`.
- Listado con filtros reactivos por artista y título.
- Formulario crear/editar con campos del esquema (Álbum, año, fecha/hora, descripción, contacto).
- Baja lógica desde la UI (ocultar).
- Gestión de playlists (crear, agregar, quitar, eliminar) y reproductor simulado.
- Diseño moderno y responsivo.

Prueba end-to-end (requiere backend corriendo):

```bash
npm run test:e2e
```
- Necesita navegadores Playwright: `npx playwright install chromium` (una vez). Respeta `API_URL` para el backend (default `http://localhost:3000`) y `http://localhost:5173` para la app.

## Estructura

- `backend/` – NestJS, Prisma (MongoDB), JWT auth, tests (Jest + Supertest + mongodb-memory-server), seed.
- `frontend/` – React, Vite, Playwright E2E.

## Notas

- Asegúrate de exportar `DATABASE_URL` apuntando a tu Mongo antes de arrancar el backend/seed/tests.
- Admin seed: `admin@example.com` / `admin123`. Cambia en `prisma/seed.ts` si lo deseas.
