# Arquitectura actual

## Runtime

- Next.js 15 App Router, React 19 y TypeScript estricto.
- Tailwind CSS 4 y Lucide para la interfaz.
- Zod valida contratos y parámetros de API.
- Prisma y PostgreSQL forman la capa de persistencia.
- El adaptador API-Football implementa el contrato `FootballDataProvider`.

## Flujo de datos disponible

```text
Browser
  ├─ GET /api/v1/fixtures?date=AAAA-MM-DD
  │    └─ API-Football v3 (llave local de la persona en PWA)
  └─ POST /api/v1/admin/sync (Bearer SYNC_SECRET)
       ├─ API-Football v3
       └─ Prisma → PostgreSQL → IngestionJobLog
```

La ingesta manual puede actualizar ligas, temporadas, equipos, árbitros y partidos. Con `includeDetails` añade estadísticas de equipo y jugador, eventos y snapshots de cuotas para partidos finalizados. El historial de cuotas se conserva como snapshots; eventos y estadísticas de partido se reemplazan en una sincronización repetida.

## Núcleo

- `src/core/domain`: tipos canónicos con `null` explícito.
- `src/core/providers`: puerto de proveedor, validación Zod y normalización API-Football.
- `src/core/stats`: resúmenes numéricos, frecuencias históricas e intervalo de Wilson.
- `src/core/prediction`: cálculo de referencia Poisson, con muestra mínima y margen aproximado sobre la media.
- `src/core/scanner`: pendiente de conectar a partidos, datos y cuotas persistidos.
- `src/infrastructure/db`: cliente Prisma compartido en desarrollo.
- `src/infrastructure/ingestion`: upserts y registro de trabajos.
- `prisma/schema.prisma`: entidades de autenticación, datos deportivos, pronósticos e historial.

El Poisson incluido es una referencia de un solo mercado basada en la media observada; no ajusta por rival, árbitro, competición, localía ni forma ponderada. No debe interpretarse como modelo calibrado ni como recomendación de apuesta.

## Seguridad y operación

- En la PWA estática, cada navegador guarda la llave de API-Football localmente. `API_FOOTBALL_KEY` y `SYNC_SECRET` se leen en el servidor para la ingesta a PostgreSQL.
- La ruta de ingesta requiere un secreto Bearer independiente y limita las solicitudes a diez ligas por ejecución.
- `.env` se excluye de Git.
- Hay caché de 60 segundos en el endpoint de fixtures para reducir llamadas repetidas.
- La API y las pantallas no exponen un login de usuario; la autenticación RBAC del esquema todavía necesita implementación.

## Límites deliberados

La consulta de calendario y la ingesta manual sí funcionan con credenciales válidas. Las pantallas de tendencias, comparador, escáner, predicciones e histórico siguen vacías hasta conectar consultas agregadas a PostgreSQL y un backtest con resultados reales. La disponibilidad de estadísticas y cuotas depende del proveedor y su cobertura por competición.
