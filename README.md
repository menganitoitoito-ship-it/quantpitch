# QuantPitch

Plataforma web en español para análisis estadístico de fútbol. El proyecto prioriza datos trazables: si un proveedor o una estadística no está disponible, la interfaz lo indica en lugar de rellenarlo con valores inventados.

## Estado actual

- Dashboard responsive con estados vacíos honestos y conexión de partidos del día a API-Football.
- Conexión de API-Football desde Configuración: cada persona pega su propia llave y la app la guarda en ese navegador.
- Validación de entrada con Zod y cálculos puros de resumen, frecuencia Over/Under e intervalo de Wilson.
- Estimador Poisson de referencia con muestra mínima e intervalo aproximado para la media observada.
- Modelo Prisma para partidos, equipos, jugadores, eventos, cuotas, predicciones y resultados.
- Ingesta manual protegida por `SYNC_SECRET`, con upserts idempotentes para fixtures, equipos y estadísticas, más log de ejecuciones.
- PWA instalable con iconos, manifest, registro de service worker y fallback offline para la aplicación.
- Publicación estática del dashboard y PWA en GitHub Pages mediante GitHub Actions.
- Secciones preparadas para equipos, jugadores, árbitros, mercados, comparador, predicciones, escáner e histórico.

La ingesta es manual. La autenticación de usuarios, comparación con resultados reales y conexión de todos los módulos analíticos a PostgreSQL aún requieren desarrollo. Las páginas que dependen de esas piezas lo comunican y no simulan resultados.

## Publicación

GitHub Pages publica la interfaz compilada desde `main` con el workflow `.github/workflows/pages.yml`. La publicación del repositorio está en `https://menganitoitoito-ship-it.github.io/quantpitch/`. Cada persona puede conectar su cuenta gratuita de API-Football en Configuración y consultar partidos desde la app. La ingesta manual y el guardado de datos en PostgreSQL requieren desplegar el backend en un servicio con funciones de servidor.

Para generar localmente el sitio que publica Pages, ejecuta `npm run build:pages`; el resultado queda en `out/`.

## Requisitos

- Node.js 20 o posterior.
- PostgreSQL 16 si vas a usar la base de datos Prisma.
- Una clave de API-Football para consultar partidos reales.

## Inicio local

```bash
npm ci
cp .env.example .env
```

Configura `API_FOOTBALL_KEY` en `.env`. Para las funciones que dependen de PostgreSQL, configura también `DATABASE_URL` y aplica el esquema:

```bash
npx prisma generate
npx prisma db push
npm run dev
```

Abre `http://localhost:3000`. El endpoint `GET /api/v1/fixtures?date=AAAA-MM-DD` consulta el calendario del proveedor. El dashboard envía la fecha local del navegador. La configuración de la base de datos no es necesaria para esa consulta.

Para persistir fixtures, configura `DATABASE_URL` y `SYNC_SECRET`, inicia el servidor y llama `POST /api/v1/admin/sync` con un token Bearer. El cuerpo requiere `leagueIds` y `seasonYear`; admite `fromDate`, `toDate` e `includeDetails`. Consulta el ejemplo de curl en Configuración. Limita la ventana y el número de ligas, ya que el detalle de cada partido usa llamadas adicionales de API.

Para revisar la PWA en modo producción local:

```bash
npm run build
npm run start
```

El service worker se registra en producción. En desarrollo, la app sigue funcionando en el navegador sin instalarlo.

## Variables de entorno

| Variable | Uso |
| --- | --- |
| `DATABASE_URL` | Conexión PostgreSQL de Prisma. |
| `API_FOOTBALL_KEY` | Clave del servidor para API-Football. |
| `API_FOOTBALL_BASE_URL` | URL base; por defecto `https://v3.football.api-sports.io`. |
| `AUTH_SECRET` | Reservada para la capa de autenticación planificada. |
| `SYNC_SECRET` | Protege la ruta manual de ingesta. Genera un valor distinto de `AUTH_SECRET`. |
| `PUBLIC_FIXTURE_API_ENABLED` | Debe ser `true` para servir fixtures desde una instancia de producción. Déjalo en `false` hasta contar con permisos de publicación. |

No subas `.env` a GitHub. El `.gitignore` excluye variables locales y credenciales.

## Datos y licencias

La cobertura de API-Football depende de la competición y el partido. Sus términos indican que el acceso a la API no concede automáticamente una licencia para publicar sus datos; el uso en sitios públicos o relacionado con apuestas puede necesitar permisos adicionales. Lee [docs/data-providers.md](docs/data-providers.md) y confirma las licencias antes de desplegar una instancia que muestre datos deportivos a terceros. En producción, el endpoint público de fixtures queda desactivado hasta establecer `PUBLIC_FIXTURE_API_ENABLED=true`.

## Arquitectura

- `src/core/domain`: tipos canónicos con `null` explícito.
- `src/core/providers`: contrato, esquemas y adaptador API-Football.
- `src/core/stats`: cálculos descriptivos y frecuencias históricas.
- `src/core/prediction`: estimador Poisson de referencia.
- `src/app/api/v1`: rutas API propias.
- `prisma/schema.prisma`: modelo relacional para datos y validación histórica.
- `public/manifest.webmanifest`, `public/sw.js`: instalación y soporte offline de la PWA.

Más detalle en [arquitectura](docs/architecture.md), [base de datos](docs/database.md) y [proveedores](docs/data-providers.md).

## Comandos

```bash
npm run dev
npm run build
npm run start
npm run typecheck
npm test
```
