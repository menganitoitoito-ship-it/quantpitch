# Base de datos

El esquema PostgreSQL está definido en [`prisma/schema.prisma`](../prisma/schema.prisma).

## Entidades

- Usuarios y configuración de alertas.
- Ligas, temporadas, equipos, árbitros y jugadores.
- Fixtures, estadísticas de equipo/jugador y eventos.
- Snapshots de cuotas.
- Predicciones y resultados liquidados para backtesting.
- Logs de ingesta.

Los campos deportivos que pueden faltar son anulables. Las claves de proveedor se guardan junto con los identificadores externos para permitir varios adaptadores.

## Inicializar

```bash
npx prisma generate
npx prisma db push
```

`db push` es útil en desarrollo. Para producción, crea migraciones revisables con `npx prisma migrate dev --name init` y despliega con `npx prisma migrate deploy`.

La ruta de ingesta disponible persiste fixtures y, si se solicita, detalles de partidos finalizados. Las consultas agregadas usadas por equipos, jugadores, tendencias, predicciones e histórico aún están pendientes.
