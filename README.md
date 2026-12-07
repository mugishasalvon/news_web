# INTEGO NEWS

INTEGO NEWS is a professional written news platform — a monorepo with Express + MySQL backend and React + Vite frontend.

## Architecture

- `frontend/` — Vite + React + Tailwind CSS
- `backend/` — Express + mysql2
- `database/` — schema.sql + seed.sql
- Root `package.json` uses `concurrently` for `npm run dev`
- Public published-article index: `/articles`

## Prerequisites

- Node.js >= 20
- XAMPP MariaDB 10.4.32 running on `localhost:3306` (user `root`, no password)

## Setup

### 1. Start MySQL

Open XAMPP Control Panel and start the MariaDB service, or run:

```cmd
net start mysql
# or directly:
C:\xampp\mysql\bin\mysqld.exe --defaults-file="C:\xampp\mysql\bin\my.ini" --console
```

### 2. Install dependencies

```cmd
npm run install:all
```

### 3. Configure environment

Copy `.env.example` to `.env` in `backend/`:

```cmd
copy backend\.env.example backend\.env
```

Edit `backend\.env` as needed (defaults work for local dev).

### 4. Import database

For a fresh local installation only:

```cmd
C:\xampp\mysql\bin\mysql.exe -u root < database\schema.sql
C:\xampp\mysql\bin\mysql.exe -u root < database\seed.sql
```

`schema.sql` recreates the database tables and deletes existing data. For an existing installation, keep the current database and run the additive migration instead:

```cmd
cd backend
npm run migrate:cms
```

The migration adds archive/recycle-bin article states, author and category profile fields, homepage section tables, and related CMS fields without dropping content.

### 5. Create admin user

```cmd
cd backend
npm run createAdmin
```

Default admin: `admin@example.com` / `Admin123!` (overridable via `.env`).

### 6. Run development

```cmd
# From root
npm run dev
```

- Backend: http://localhost:5000
- Frontend: http://localhost:5173

## Admin Login

Navigate to http://localhost:5173/admin/login
Default credentials: `admin@example.com` / `Admin123!`

## Project Structure

```
news_web/
├── database/
│   ├── schema.sql
│   └── seed.sql
├── backend/
│   ├── server.js
│   ├── .env.example
│   ├── .env
│   ├── scripts/
│   │   ├── createAdmin.js
│   │   └── migrateCms.js
│   ├── src/
│   │   ├── app.js
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── middleware/
│   │   ├── services/
│   │   └── utils/
│   └── uploads/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── layouts/
│   │   ├── routes/
│   │   ├── context/
│   │   └── services/
│   └── ...
├── package.json
└── .gitignore
```

## API Endpoints

### Public
- `GET /api/health` — health check
- `GET /api/news` — list published news (pagination: `?page=&limit=`)
- `GET /api/news/:slug` — article detail
- `GET /api/news/featured` — featured articles
- `GET /api/categories` — category list
- `GET /api/categories/:slug/news` — news by category
- `GET /api/authors` — author list
- `GET /api/tags` — tag list
- `GET /api/search?q=` — full-text search with filters
- `GET /api/admin/breaking/active` — active breaking news
- `GET /api/comments/news/:slug` — approved comments for article
- `POST /api/comments` — submit comment (guest)
- `GET /api/admin/ads` — active advertisements

### Admin (authenticated, CSRF-protected)
- `POST /api/admin/auth/login` — login (sets httpOnly cookie)
- `POST /api/admin/auth/logout` — logout
- `GET /api/admin/auth/me` — current admin
- `PATCH /api/admin/auth/me` — update admin name, email, and profile image
- `POST /api/admin/auth/password` — change password after verifying the current password
- `GET /api/admin/dashboard` — dashboard stats
- `GET /api/homepage` — enabled homepage sections and their published articles
- `GET/PUT /api/admin/homepage` — read and update homepage sections and article selections
- `GET /api/news/admin` — authenticated admin article listing (optional `status`)
- `GET /api/news/admin/:id` — authenticated admin article details
- `POST /api/news` — create an article (supports `tag_ids`)
- `PUT/DELETE /api/news/:id` — update or delete an article (updates `tag_ids` when supplied)
- `PATCH /api/news/admin/:id/publish|archive|restore` — article lifecycle actions
- `GET/POST/PUT/DELETE /api/categories` — category CRUD
- `GET/POST/PUT/DELETE /api/authors` — author CRUD
- `GET /api/authors/:id` and `GET /api/authors/:id/news` — public author profile and published articles
- `GET/POST/PUT/DELETE /api/tags` — tag CRUD
- `GET/POST/DELETE /api/admin/media` — media upload
- `GET /api/comments/admin` — filtered, searchable, paginated comment moderation
- `PUT /api/comments/:id/status` and `DELETE /api/comments/:id` — comment moderation
- `GET /api/admin/ads/admin` — ad list; `POST /api/admin/ads` creates ads
- `GET/PUT/DELETE /api/admin/ads/admin/:id` — edit, schedule, activate, or remove ads
- `GET/POST/PUT/DELETE /api/admin/breaking` — prioritized and scheduled breaking news
- `GET/PUT /api/admin/settings` — website settings
- `GET /api/admin/analytics?range=7|30|90` — analytics overview and ad click-through rate

## Security

- JWT in httpOnly, SameSite=Strict cookie
- CSRF double-submit via `x-csrf-token` header
- bcrypt password hashing
- Login rate limiting (5 attempts per 15 min)
- `sanitize-html` allowlist for rich text
- Multer upload validation (MIME + extension, 5 MB max, jpg/png/webp)
- Upload directories are restricted to `news`, `authors`, `categories`, `admins`, and `ads`
- Parameterized queries via mysql2
- Helmet headers, CORS with credentials

## Deployment

- Build frontend: `cd frontend && npm run build`
- Set `NODE_ENV=production`, `COOKIE_SECURE=true`
- Use a process manager (PM2) for backend
- Serve `frontend/dist` via reverse proxy (nginx); proxy both `/api` and `/uploads` to the backend
- Persistent disk for `backend/uploads/`
