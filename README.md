# CAT Centre (`cat-centre`)

Rediseño completo de **CAT — Centre Assistència Terapèutica** (`https://www.fisioterapiaosteopatia.cat`) siguiendo **Brandbook Oficial v3**, con portal privado de ejercicios (`7 zonas × 5 niveles`) y panel de administración con control total.

## Stack
- **Frontend**: Astro 5 (SSG estático) + React 19 Islands + TypeScript estricto + Tailwind CSS v4 (`pnpm`)
- **Tipografía oficial**: `Plus Jakarta Sans` + `Nunito` + `DM Sans` (autoalojadas)
- **Idiomas**: Català (`/`), Español (`/es/`), English (`/en/`), Français (`/fr/`)
- **Backend**: Supabase **París (`eu-west-3`)** — Postgres + Auth + Private Storage (`cat-exercise-pdfs`) + 2 Edge Functions
- **Seguridad**: Cero secretos ni contraseñas en el repositorio. Configura `.env` tomando `.env.example` como base.

## Comandos
```bash
pnpm install
pnpm dev
pnpm build
pnpm audit:seo
node scripts/verify-supabase-security.mjs
```

Ver [PROJECT_HANDOFF_CAT.md](./PROJECT_HANDOFF_CAT.md) para arquitectura y despliegue.
