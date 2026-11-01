# Operación e integración de plataformas — CHAMBAAGO.COM

## Fuente principal
- GitHub `navarroyorber24-dev/chambaago`, rama `main`: fuente única del código.
- Los cambios entran mediante Pull Request.
- GitHub Actions y GitLab CI ejecutan compilación/verificación. GitLab recibe cambios automáticamente solo si el mirror está configurado.

## Producción
- Railway es el despliegue principal conectado al repositorio y rama de producción.
- Las variables y secretos viven en Railway; nunca se guardan en Git.
- PostgreSQL de Railway es la base de datos de producción. No borrar volúmenes ni cambiar la conexión sin respaldo.
- Tras cada despliegue, verificar estado SUCCESS, migraciones, logs, home, login y APIs.

## Revisión
- CodeRabbit revisa Pull Requests cuando la aplicación está instalada y autorizada en el repositorio.
- No aprobar cambios sin compilación y pruebas de producción.

## Vercel
- No es la plataforma de producción principal mientras persista el límite de compilaciones.

## Criterios de aceptación
1. `npm ci` y `npm run build` terminan sin errores.
2. Railway despliega el commit esperado y queda en SUCCESS.
3. Home, acceso, APIs de cliente/profesional y carga de archivos responden correctamente.
4. No hay errores 4xx/5xx inesperados en recursos.
5. Pagos, GPS, recepción de fondos y reseñas se prueban con cuentas de prueba antes de anunciar disponibilidad.
