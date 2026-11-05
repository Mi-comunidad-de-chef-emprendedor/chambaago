# CHAMBAAGO — arquitectura unificada

## Objetivo y límites
Este repositorio será la fuente única de código de CHAMBAAGO. Macaly queda fuera de este trabajo: no se modifica su proyecto, archivos, base de datos, dominios, publicación ni conexiones.

## Repositorio central
- GitHub: `navarroyorber24-dev/chambaago`
- Rama de integración: `integration/chambaago-unificado`
- Base de la rama: `fix/sql-parameter-types`.
- Esta rama no es producción. No conectar Railway a ella hasta que build, pruebas funcionales y revisión de datos estén aprobados.

## Componentes
- Aplicación principal: Next.js 15 en la raíz, con APIs y pantallas de clientes, profesionales y administración.
- Datos: PostgreSQL; esquema y migración existentes en `db/`.
- Flujos presentes: solicitudes, cotizaciones, servicios activos, seguimiento GPS, comprobantes, reseñas, pagos, comisiones y liquidaciones.
- WhatsApp Cloud API: `app/api/webhooks/whatsapp/route.js`; el esquema incorpora `whatsapp_webhook_events`. Pendiente probar con credenciales reales y un evento de Meta.
- Agente y chat: aplicación Eve en `apps/agent/`, aislada de las rutas y dependencias de la app principal.

## Despliegue previsto
- Railway: aplicación principal desde la raíz. Mantener la base y variables actuales; no cambiar la fuente ni aplicar parches hasta probar en un entorno separado.
- Vercel: aplicación del agente desde `apps/agent`, enlazada al mismo repositorio con Root Directory `apps/agent`. No desplegar desde esta rama de integración antes de validarla.
- Un repositorio GitHub, con dos aplicaciones en el monorepo y destinos de despliegue separados.

## Pendientes antes de producción
1. Instalar dependencias y compilar la app raíz.
2. Compilar y probar el agente desde `apps/agent`.
3. Revisar variables del agente y WhatsApp; no copiar secretos a Git.
4. Determinar cuál de las dos bases PostgreSQL de Railway contiene los datos válidos. No fusionar ni borrar volúmenes.
5. Probar WhatsApp con Meta y verificar persistencia y deduplicación.
6. Probar registro, login, solicitud, cotización, pago, seguimiento, reseña, comisión y liquidación.
7. Abrir PR hacia `main` solo con pruebas verdes. No borrar repositorios de origen hasta verificar que todo lo necesario quedó integrado.

## Orígenes revisados
- `CHAMBAAGO.COM-`: esqueleto Next.js 16 con Better Auth, Stripe y Capacitor; no se mezcla su raíz con la app que ya tiene flujos de marketplace.
- `chambagos-agent`: origen de `apps/agent/`.
- `-DESARRADOR-YORBERNAVARRO25-`: prototipo HTML/localStorage; no sustituye el backend PostgreSQL.
- `chambaago`: repositorio central de la aplicación principal.

## Infraestructura observada (solo lectura)
- Railway tiene dos proyectos relacionados: `zonal-vibrancy` y `motivated-charm`. En `motivated-charm` se observó un servicio `chambaago` conectado al repositorio central en la rama `fix/sql-parameter-types` dentro del entorno `chambaago-pr-8`, con un despliegue exitoso. También existen dos servicios PostgreSQL con volúmenes distintos; no se ha determinado cuál contiene los datos válidos.
- Vercel muestra varios proyectos con nombres relacionados con Chambaago, pero el contexto de Git no reporta proyectos enlazados y la consulta de despliegues de esos proyectos devolvió cero resultados.
- No se ha ejecutado ninguna acción sobre Macaly ni se han cambiado servicios o variables de producción.
