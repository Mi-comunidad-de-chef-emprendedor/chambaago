CREATE TABLE IF NOT EXISTS usuarios (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    telefono VARCHAR(20) NOT NULL,
    rol VARCHAR(20) CHECK (rol IN ('cliente', 'profesional')) NOT NULL,
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS profesionales (
    id INT PRIMARY KEY REFERENCES usuarios(id) ON DELETE CASCADE,
    especialidad VARCHAR(50) NOT NULL,
    documento_identidad VARCHAR(50) UNIQUE NOT NULL,
    verificado BOOLEAN DEFAULT FALSE,
    mision_prestador TEXT,
    recomendaciones INT DEFAULT 0
);
CREATE TABLE IF NOT EXISTS solicitudes_servicio (
    id SERIAL PRIMARY KEY,
    cliente_id INT REFERENCES usuarios(id) ON DELETE CASCADE,
    categoria VARCHAR(50) NOT NULL,
    descripcion TEXT NOT NULL,
    url_evidencia VARCHAR(255),
    direccion_texto VARCHAR(255) NOT NULL,
    estado VARCHAR(20) CHECK (estado IN ('abierta', 'en_progreso', 'completada')) DEFAULT 'abierta',
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS cotizaciones (
    id SERIAL PRIMARY KEY,
    solicitud_id INT REFERENCES solicitudes_servicio(id) ON DELETE CASCADE,
    profesional_id INT REFERENCES profesionales(id) ON DELETE CASCADE,
    precio_propuesto NUMERIC(10, 2) NOT NULL,
    tiempo_estimado_llegada VARCHAR(50) NOT NULL,
    comision_plataforma NUMERIC(10, 2) GENERATED ALWAYS AS (precio_propuesto * 0.10) STORED,
    estado VARCHAR(20) CHECK (estado IN ('pendiente', 'aceptada', 'rechazada')) DEFAULT 'pendiente'
);
CREATE TABLE IF NOT EXISTS servicios_activos (
    id SERIAL PRIMARY KEY,
    solicitud_id INT REFERENCES solicitudes_servicio(id) ON DELETE CASCADE,
    cotizacion_aceptada_id INT REFERENCES cotizaciones(id) ON DELETE CASCADE,
    cliente_latitud NUMERIC(10, 8),
    cliente_longitud NUMERIC(11, 8),
    profesional_latitud NUMERIC(10, 8),
    profesional_longitud NUMERIC(11, 8),
    estado_seguimiento VARCHAR(40) DEFAULT 'pago_confirmado_en_custodia',
    fecha_completado TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_servicios_profesional ON cotizaciones(profesional_id, estado);
ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS password_hash TEXT;
ALTER TABLE servicios_activos ADD COLUMN IF NOT EXISTS comision_estado VARCHAR(20) DEFAULT 'pendiente'
  CHECK (comision_estado IN ('pendiente','en_revision','confirmada'));
ALTER TABLE servicios_activos ADD COLUMN IF NOT EXISTS comprobante_comision TEXT;
ALTER TABLE solicitudes_servicio ALTER COLUMN url_evidencia TYPE TEXT;
ALTER TABLE solicitudes_servicio ADD COLUMN IF NOT EXISTS latitud NUMERIC(10,8);
ALTER TABLE solicitudes_servicio ADD COLUMN IF NOT EXISTS longitud NUMERIC(11,8);
ALTER TABLE profesionales ADD COLUMN IF NOT EXISTS tipo_documento VARCHAR(20);
ALTER TABLE profesionales ADD COLUMN IF NOT EXISTS foto_documento TEXT;

-- WhatsApp Cloud API inbound events. Idempotent by event_id; never stores raw webhook payloads or media bytes.
CREATE TABLE IF NOT EXISTS whatsapp_webhook_events (
    event_id TEXT PRIMARY KEY,
    event_type VARCHAR(20) NOT NULL CHECK (event_type IN ('message', 'status')),
    message_id TEXT,
    sender_phone VARCHAR(32),
    delivery_status VARCHAR(20),
    message_type VARCHAR(32),
    message_text TEXT,
    media_id TEXT,
    occurred_at TIMESTAMPTZ,
    received_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_whatsapp_events_sender_received
    ON whatsapp_webhook_events(sender_phone, received_at DESC);
CREATE INDEX IF NOT EXISTS idx_whatsapp_events_message
    ON whatsapp_webhook_events(message_id);
