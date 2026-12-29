# Proveedores de datos

## Adaptador implementado

El adaptador inicial usa API-Football v3 mediante el contrato `FootballDataProvider`. En la PWA estática, cada persona puede guardar su propia llave en el navegador; el adaptador consulta partidos directamente a API-Football. En un despliegue con servidor, las rutas de ingesta usan `API_FOOTBALL_KEY` desde las variables del servidor. El adaptador normaliza partidos, estadísticas de equipo y jugador, eventos y cuotas. Los datos ausentes se conservan como `null`.

La cobertura varía por competición, temporada y partido. API-Football expone la cobertura en el endpoint de ligas, pero indica que una cobertura marcada como disponible no garantiza que cada partido tenga ese dato. El adaptador tampoco supone que los eventos por minuto incluyan córners.

## Comparación consultada el 29 de diciembre de 2026

| Proveedor | Acceso y capacidad anunciada | Encaje para este proyecto |
| --- | --- | --- |
| API-Football | Plan gratuito: 100 solicitudes al día. El plan Pro publicado cuesta US$16 al mes e incluye 7.500 solicitudes diarias. | Buen punto de partida para validar el adaptador y el calendario. La cuota gratuita no alcanza para ingestar temporadas completas con estadísticas por partido. |
| Sportmonks Football | Plan gratuito anunciado con cuatro ligas y 180 solicitudes por hora. Starter parte de €29 al mes para cinco ligas elegidas y 2.000 solicitudes por entidad/hora. | Alternativa a valorar si se necesitan ligas elegidas, datos históricos y soporte. |
| Sportradar / Opta | Acceso y precios comerciales sujetos a contrato y cobertura contratada. | No se implementan hasta contar con una oferta y condiciones de uso para el caso concreto. |

Los precios y límites pueden cambiar; confirma el plan en la página oficial antes de contratar. Referencias: [API-Football pricing](https://www.api-football.com/pricing), [documentación API-Football v3](https://www.api-football.com/documentation-v3), [planes Sportmonks](https://www.sportmonks.com/football-api/plans-pricing/) y [plan gratuito Sportmonks](https://www.sportmonks.com/football-api/free-plan/).

## Permisos de uso y publicación

Tener acceso a la API no equivale automáticamente a tener permiso para redistribuir o publicar sus datos. Los términos de API-Football dicen que no conceden por sí mismos una licencia de publicación y que el uso en apuestas o productos públicos puede requerir derechos adicionales. Antes de mostrar datos en una instancia pública o usar la plataforma para apuestas, solicita confirmación escrita a API-Sports y a los titulares de derechos relevantes. Consulta sus [términos vigentes](https://www.api-football.com/terms) y [términos de API-Sports](https://api-sports.io/terms).

El repositorio contiene código y ningún dato deportivo ni credencial. La PWA consulta la API cuando la persona añade su llave en Configuración; la ingesta en base de datos se ejecuta desde el servidor.

## Límite actual

La integración activa cubre la consulta de partidos por fecha a través de `/api/v1/fixtures`. El esquema Prisma y las interfaces canónicas ya contemplan estadísticas, eventos, cuotas e historial, pero el proceso de ingesta persistente y la conexión de todos los módulos de análisis a PostgreSQL todavía no están implementados. Ningún módulo debe mostrar porcentajes o predicciones hasta que esos datos se ingieran y se validen.
