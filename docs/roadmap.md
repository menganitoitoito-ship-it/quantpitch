# Fases del proyecto

## Completado en esta entrega

- Contrato de proveedor y adaptador API-Football.
- Esquemas Prisma para catálogo, partidos, stats, cuotas, predicciones y backtesting.
- Dashboard responsive, 14 rutas de navegación y configuración de entorno.
- Consulta real del calendario por fecha.
- Ingesta manual de fixtures y detalles, protegida por `SYNC_SECRET`, con logging.
- Agregados numéricos, frecuencia histórica con Wilson y baseline Poisson.
- PWA con instalación y página de desconexión.
- Pruebas unitarias del adaptador, contratos y cálculos; build de producción.

## Pendiente antes de llamar a la plataforma un producto terminado

1. Añadir migraciones y automatizar la ingesta con límites por proveedor.
2. Leer datos persistidos desde páginas y endpoints de estadísticas.
3. Implementar ventanas de partidos, splits local/visitante, comparador y gráficos con datos reales.
4. Completar modelos de conteo y ajustar por rival, competición, árbitro y forma reciente.
5. Implementar escáner con relevancia estadística, cuotas y filtros configurables.
6. Liquidar resultados, guardar backtests y mostrar calibración/Brier Score.
7. Añadir autenticación, RBAC, configuración de alertas y protección de endpoints.
8. Revisar pruebas de integración con PostgreSQL, accesibilidad y despliegue.
9. Confirmar permisos comerciales y de publicación para la fuente de datos.

No se muestran datos de prueba en la interfaz. Es necesario configurar una base de datos, una clave deportiva y permisos de uso para desplegar datos reales.
