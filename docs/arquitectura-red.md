# Arquitectura central y red de despliegue — CHAMBAAGO.COM

## Fuente central de verdad
- Repositorio de producción actual: `navarroyorber24-dev/chambaago`.
- Rama de producción: `main`.
- Servicio de producción actual: Railway `motivated-charm / chambaago`.
- Dominio activo: `https://chambaago-production.up.railway.app`.
- Base de datos: PostgreSQL enlazado por `DATABASE_URL`. No cambiar ni borrar bases/volúmenes hasta identificar el destino exacto de esa variable y realizar una copia de seguridad.
- El repositorio público `navarroyorber24-dev/CHAMBAAGO.COM-` no es actualmente la fuente del servicio Railway activo. No se deben mezclar ni desplegar sus cambios directamente sin reconciliar código, esquema y variables.

## Ramas y flujo
- `main`: producción. Railway sigue esta rama.
- `develop`: integración de cambios ya revisados.
- `feature/*`: funcionalidades nuevas; PR hacia `develop`.
- `fix/*`: correcciones; PR hacia `develop`.
- `release/*`: preparación y validación de versión; PR hacia `main` después de integrar y probar en `develop`.
- No conectar Railway a ramas experimentales. La promoción a producción se hace mediante PR revisado y CI verde.

## Flujo funcional de la plataforma
1. Cliente crea una solicitud con categoría, descripción, foto y ubicación GPS.
2. Profesionales consultan solicitudes abiertas y envían cotizaciones.
3. Cliente acepta una cotización; la API crea el servicio activo y genera la referencia de pago.
4. Cliente confirma el pago mediante el canal definido; la plataforma debe conservar evidencia y estado auditable.
5. Profesional actualiza estados de seguimiento y ubicación.
6. Cliente confirma la finalización y deja una reseña obligatoria.
7. La comisión y el pago al profesional deben avanzar por estados auditables, sin marcar como recibido un pago que no haya sido confirmado.

## WhatsApp: recepción de mensajes
La integración existente genera enlaces `wa.me` para que el cliente contacte a la empresa. Eso no equivale a recepción automática por API.
La rama de integración añade el webhook de Meta WhatsApp Cloud API:
- Verificación GET: `/api/webhooks/whatsapp` mediante `WHATSAPP_VERIFY_TOKEN`.
- Firma POST: valida `X-Hub-Signature-256` con `WHATSAPP_APP_SECRET`.
- Registra mensajes entrantes y estados de entrega en `whatsapp_webhook_events`.
- Deduplica eventos por `event_id`; no guarda el payload completo ni bytes de archivos multimedia.
- Devuelve error temporal si no puede persistir para que Meta pueda reintentar.

Variables requeridas en Railway (servicio `chambaago`):
- `WHATSAPP_VERIFY_TOKEN`: secreto aleatorio elegido para la verificación del webhook.
- `WHATSAPP_APP_SECRET`: App Secret del panel Meta Developers; nunca publicarlo en GitHub.
- `WHATSAPP_NUMERO_EMPRESA`: número de contacto que ya utiliza la app.

Configurar en Meta Developers:
- Callback URL: `https://chambaago-production.up.railway.app/api/webhooks/whatsapp`.
- Verify token: el mismo valor configurado en Railway.
- Suscribir el objeto WhatsApp Business Account al campo `messages`.
- Enviar un mensaje de prueba y confirmar que aparece un registro en la base de datos.

Esta rama implementa recepción y registro seguro; no envía respuestas automáticas ni descarga archivos multimedia. Para enviar mensajes por Cloud API se requieren además un Access Token, Phone Number ID, permisos y plantillas aprobadas cuando correspondan.

## Health check
- Endpoint de salud de la aplicación: `GET /api/health`.
- Comprueba conectividad real con PostgreSQL (`SELECT 1`) y responde 503 si la base no está disponible.
- Después de integrar y validar esta rama, configurar el healthcheck del servicio Railway en `/api/health` en lugar de usar solamente `/`.

## Controles antes de producción
- CI: `npm ci` y `npm run build` en pushes de ramas de trabajo y PR hacia `develop`/ `main`.
- Probar webhook con una solicitud real de Meta; no basta con un build correcto.
- Confirmar qué PostgreSQL usa `DATABASE_URL` antes de retirar el segundo servicio.
- Hacer backup antes de cualquier migración destructiva.
- Mantener secretos únicamente en variables de Railway.
- Revisar y completar reseñas obligatorias, confirmación de recepción del pago y conciliación de comisiones antes de declarar todo el flujo comercial terminado.
