# CAT Centre — Documentación de Arquitectura y Guía de Despliegue (v3)

## 1. Identidad Oficial (`CAT-BRANDBOOK-v3.md`)
- **Marca**: CAT — Centre Assistència Terapèutica (Pere Pallejà Garcia · NIF `46133051L`)
- **Ubicación**: Carrer del Roser, 18, 17257 Torroella de Montgrí (Girona)
- **Paleta 60-30-10**: Blanco Clínico (`#FFFFFF`), Hielo Clínico (`#F4F8FA`), Bruma Azul (`#E6EDF3`), Borde Sutil (`#D4E1EC`), Deep Navy (`#0D3B66`), Azul Pizarra (`#1B4965`), Healing Teal (`#00A896`), Ocean Aqua (`#00B4D8`), Menta Suave (`#E6F7F5`), Ámbar Vital (`#FF8821`).
- **Tipografía oficial**: `Plus Jakarta Sans` (Display), `Nunito` (Lectura), `DM Sans` (`tabular-nums`).
- **Logotipos vectoriales**: `Propuesta-1-manos` copiados en `public/brand/cat-*.svg`.

---

## 2. Proyecto Supabase de Pruebas (París · `eu-west-3`)
- **Región**: `eu-west-3` (West EU · París — región Supabase más cercana a Catalunya/España; el proyecto anterior de Irlanda `eu-west-1` ha sido pausado).
- **Bucket privado de PDFs**: `cat-exercise-pdfs` (máx. 15 MB, solo `application/pdf`, enlaces firmados temporales).
- **Edge Functions activas**:
  - `admin-manage-users` (gestión de usuarios, contraseñas aleatorias, renovaciones +2 meses, asignaciones y bajas).
  - `send-appointment-email` (formulario stateless de citas; listo para activar Gmail SMTP añadiendo secrets `GMAIL_USER`, `GMAIL_APP_PASSWORD` y `ADMIN_NOTIFICATION_EMAIL`).

> **Seguridad GitGuardian**: Ninguna clave API ni contraseña se guarda en este repositorio. Todos los valores viven exclusivamente en el archivo local `.env` (ignorado por Git) y en las variables de entorno de Vercel / GitHub Secrets.

---

## 3. Usuarios de Prueba (Entorno Demo)
Las contraseñas actualizadas se almacenan únicamente en `.env` local (`DEMO_*_PASSWORD`) o gestor de contraseñas:
- **Administrador**: `admin-cat` (`DEMO_ADMIN_PASSWORD`)
- **Trabajador (Fijo, sin caducidad)**: `fisio-cat` (`DEMO_WORKER_PASSWORD`)
- **Paciente Activo (2 meses)**: `pacient-demo` (`DEMO_PATIENT_ACTIVE_PASSWORD`)
- **Paciente Caducado (bloqueado RLS)**: `pacient-caducat` (`DEMO_PATIENT_EXPIRED_PASSWORD`)

---

## 4. Rutas
- Web pública: `/`, `/es/`, `/en/`, `/fr/`
- 9 páginas SEO por terapia: `/terapies/[slug]/`
- Legales: `/avis-legal/`, `/politica-privacitat/`
- Portal privado pacientes y equipo (`noindex`): `/portal/`
- Panel de administración (`noindex`): `/admin/`

---

## 5. Despliegue en Vercel y Futuro FTPS
- **Vercel (previsualización)**: importar `limematheuz/cat-centre` (preset **Astro**, `pnpm build`, output `dist`) y añadir `PUBLIC_SUPABASE_URL` y `PUBLIC_SUPABASE_ANON_KEY`.
- **Migración definitiva fuera de WordPress**: subir `dist/` y `public/.htaccess` por FTPS / GitHub Actions.
