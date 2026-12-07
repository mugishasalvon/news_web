# Implementation Plan: Professional Written News Platform

## Project root
- Treat the current working directory `C:\Users\DiRECTOR ALLAiN\Desktop\news_web` as the `NEWS_PLATFORM/` root from the spec.
- Not a git repo yet; `git init` is optional and only if the user asks.

## Locked decisions (do not re-ask)
1. **Database**: XAMPP MariaDB 10.4.32 at `localhost:3306`, user `root`, empty password. MySQL must be started from XAMPP before backend tests. Binary: `C:\xampp\mysql\bin\mysql.exe`.
2. **Admin auth**: JWT in HTTP-only, SameSite=Strict cookie + CSRF (double-submit via `csrf-csrf`), login rate limiting, bcrypt hashing. No tokens in localStorage.
3. **Execution**: Build phase by phase; after each phase install deps, start MySQL/backend/frontend, seed, and verify end-to-end before proceeding.
4. **Rich text**: TipTap on frontend; backend sanitizes with `sanitize-html` allowlist before persisting.
5. **Comments**: guest name + optional email; new comments saved as `pending`, only `approved` shown publicly; admin moderates.
6. **Images**: Multer disk storage under `backend/src/uploads/{news,authors,ads}`, validate MIME + magic bytes (`file-type`), max 5 MB, jpg/png/webp only, random safe filenames, path-traversal safe.
7. **Ports**: backend `5000`, frontend `5173`. CORS allows `http://localhost:5173` with credentials.
8. **Pagination**: `?page=&limit=` on list/search endpoints; envelope `{ data, page, limit, total, totalPages }`.

## Architecture
- Monorepo: `frontend/` (Vite+React+Tailwind), `backend/` (Express+mysql2), `database/` (schema+seed). Root `package.json` uses `concurrently` for `npm run dev`.
- Backend layered: routes -> controllers -> models -> mysql2 pool; services for tokens/password/sanitize/files/trending; middleware for auth/csrf/validate/upload/rate-limit/error/helmet.
- Frontend layered: `services/api.js` axios instance (withCredentials + CSRF header), `context/AuthContext`, `layouts/{PublicLayout,AdminLayout}`, `routes/{AppRoutes,ProtectedRoute}`, reusable components per spec folders.

## Database tables (database/schema.sql)
`admins`, `categories`, `authors`, `news`, `tags`, `news_tags`, `comments`, `advertisements`, `news_views`, `breaking_news`, `website_settings` (key/value), `activity_logs`. InnoDB, FKs, unique slugs/emails, indexes on `news(status,published_at,category_id,read_count)`, FULLTEXT on `news(title,subtitle,content)` and `tags(name)`. Seed default 12 categories, demo author, demo published articles, default settings, one breaking item.

---

## PHASE 1 — Init & folder structure
- Create full tree from spec (all folders + `.gitkeep` where empty).
- Root `package.json` (`concurrently`), `.gitignore` (node_modules, .env, uploads).
- `frontend/package.json` (react, react-dom, react-router-dom, axios, lucide-react, @tiptap/react + starter-kit + extensions, vite, tailwindcss, postcss, autoprefixer).
- `backend/package.json` (express, mysql2, bcryptjs, jsonwebtoken, cookie-parser, cors, helmet, morgan, multer, file-type, sanitize-html, express-validator, express-rate-limit, csrf-csrf, dotenv, nodemon).
- **Validate**: `npm install` at root, backend, frontend all succeed; tree matches spec.

## PHASE 2 — Database
- Write `database/schema.sql` (tables above) and `database/seed.sql`.
- **Validate**: start XAMPP MySQL; run `mysql -u root < database/schema.sql` then `seed.sql`; confirm 12 tables + seed rows via `SHOW TABLES; SELECT COUNT(*)`.

## PHASE 3 — Backend server & DB connection
- `config/database.js` (mysql2 pool from env), `config/appConfig.js`, `app.js` (helmet, cors creds, cookie-parser, morgan, json, static `/uploads`, health route, error handler), `server.js`, `.env.example`.
- **Validate**: `npm run dev` boots; `GET http://localhost:5000/api/health` returns ok; DB pool connects.

## PHASE 4 — Admin auth & security
- `scripts/createAdmin.js` (env `ADMIN_NAME/EMAIL/PASSWORD`, bcrypt, insert/update).
- Services `tokenService`, `passwordService`; middleware `auth`, `csrf`, `rateLimiter`, `validate`, `errorHandler`.
- `authController` login/logout/me; `GET /api/admin/dashboard` stub protected.
- **Validate**: run createAdmin; `POST /api/admin/login` sets cookie; protected route 401 without cookie, 200 with; CSRF enforced; 6th rapid login rate-limited.

## PHASE 5 — News / categories / authors APIs
- Models + controllers + routes + validators for news (CRUD, publish/draft/schedule/feature), categories (CRUD+reorder), authors (CRUD), tags.
- Public: `GET /api/news`, `/api/news/:slug`, `/featured`, `/trending`, `/api/categories`, `/api/categories/:slug/news`.
- Slugify util with unique suffix; activity logging on admin mutations.
- **Validate**: CRUD via curl/REST; public list+detail return seeded data; pagination envelope correct.

## PHASE 6 — Local image upload
- `middleware/upload.js` (multer disk, file-type magic check, 5MB, jpg/png/webp, random name), `services/fileService` (delete), `mediaController` (upload/list/delete), `POST /api/admin/upload`, `GET/DELETE /api/admin/media`.
- **Validate**: upload valid image -> saved under uploads/, path in DB, served at `/uploads/...`; reject non-image/oversize; delete removes file+row.

## PHASE 7 — Public homepage & navigation
- Tailwind config with exact palette; `index.css` design tokens; `services/api.js`; `AuthContext`; `layouts/PublicLayout`; `components/layout` (TopNav, Hamburger, SearchBar, CategoryNav, BreakingBar, Footer), `components/news` (NewsCard 16:9, NewsGrid, FeaturedSection), `components/sidebar` (Recommended, Trending), ads + newsletter + popular categories.
- `pages/public/Home.jsx`; routes wired.
- **Validate**: `npm run dev` (5173); homepage renders seeded news from API; responsive breakpoints; nav/search/category scroll work.

## PHASE 8 — Article reading page
- `ArticleDetails.jsx` (headline, subtitle, main image, author, dates, reading time, sanitized body, extra images, share, related + same-category, comments list), `CategoryPage`, `TrendingPage`, `NotFound`.
- SEO util (title/meta/OG/JSON-LD), lazy images, skeletons.
- **Validate**: open article from card; related/category links work; layout single-column on mobile.

## PHASE 9 — Admin dashboard
- `layouts/AdminLayout`, `routes/ProtectedRoute`, `pages/admin/Login`, `Dashboard` (counts, most-read, recent activity), `ManageNews` + `CreateNews`/`EditNews` (TipTap + thumbnail + SEO + schedule/feature), `Categories`, `Authors`, `MediaLibrary`.
- **Validate**: login -> dashboard; create/edit/publish article reflects on public site; category/author/media management works.

## PHASE 10 — Search, filtering, pagination
- `GET /api/search` across title/desc/content/category/author/tags with filters + pagination; `SearchResults.jsx`; category/trending filters; pagination controls.
- **Validate**: multi-term search returns matches; filters + paging correct; empty state handled.

## PHASE 11 — Comments, ads, analytics, breaking, settings
- Comments (POST public, admin approve/reject/delete, disable), advertisements CRUD + serve + impression/click tracking, breaking-news CRUD + public bar, analytics endpoint, settings GET/PUT (name/logo/favicon/contact/social/SEO/footer/theme), activity logs.
- Admin pages: `Comments`, `Advertisements`, `BreakingNews`, `Analytics`, `Settings`.
- **Validate**: guest comment -> pending -> approve shows publicly; ad rotates + tracks; breaking toggle shows/hides bar; settings update reflects in UI.

## PHASE 12 — Testing, optimization, deployment
- Add `robots.txt`, `sitemap.xml` route, loading skeletons, image lazy/responsive, indexes review.
- Build frontend (`vite build`), lint; fix issues; write `README.md` (setup, env, DB import, createAdmin, run, deploy) + deployment notes (persistent disk for uploads, env vars, process manager, reverse proxy).
- **Validate**: production build succeeds; full E2E smoke (home->article->search->admin CRUD) passes.

---

## Security checklist (cross-cutting)
bcrypt; JWT httpOnly cookie; CSRF on mutations; express-rate-limit on login; express-validator; parameterized mysql2 queries; sanitize-html on rich text; helmet headers; multer file validation; try/catch + central error handler (no stack leaks); env-only secrets; admin-only middleware on all `/api/admin/*`.

## Out of scope (per spec)
No video/music/live/streaming, no public registration/login/accounts, no cloud image services.

## Minor defaults chosen (flag if undesired)
- Comment moderation required (pending by default).
- Trending = read_count desc over last 7 days + recent `news_views`.
- Upload limit 5 MB; backend port 5000; frontend 5173.