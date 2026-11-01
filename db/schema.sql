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

-- Reseña obligatoria del cliente para cerrar el servicio.
ALTER TABLE servicios_activos ADD COLUMN IF NOT EXISTS cerrado_at TIMESTAMP;
CREATE TABLE IF NOT EXISTS resenas (
  id SERIAL PRIMARY KEY,
  servicio_id INT NOT NULL UNIQUE REFERENCES servicios_activos(id) ON DELETE CASCADE,
  cliente_id INT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  profesional_id INT NOT NULL REFERENCES profesionales(id) ON DELETE CASCADE,
  calificacion SMALLINT NOT NULL CHECK (calificacion BETWEEN 1 AND 5),
  comentario TEXT NOT NULL CHECK (char_length(trim(comentario)) BETWEEN 8 AND 1200),
  fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_resenas_profesional ON resenas(profesional_id, fecha_creacion DESC);

-- Control de cobro del cliente y liquidación al profesional.
ALTER TABLE servicios_activos ADD COLUMN IF NOT EXISTS pago_estado VARCHAR(20);
ALTER TABLE servicios_activos ADD COLUMN IF NOT EXISTS pago_confirmado_at TIMESTAMP;
ALTER TABLE servicios_activos ADD COLUMN IF NOT EXISTS payout_estado VARCHAR(20);

-- Existing completed services belong to the old commission workflow; do not create a second payout for them.
UPDATE servicios_activos SET payout_estado='legacy'
WHERE estado_seguimiento='completado' AND payout_estado IS NULL;

-- Services already in progress are preserved as paid; accepted-but-not-started legacy services must submit proof.
UPDATE servicios_activos
SET pago_estado='confirmado', pago_confirmado_at=COALESCE(pago_confirmado_at, now())
WHERE estado_seguimiento IN ('en_camino','en_sitio','completado')
  AND (pago_estado IS NULL OR pago_estado='pendiente');
UPDATE servicios_activos
SET pago_estado='pendiente', estado_seguimiento='pendiente_pago'
WHERE estado_seguimiento='pago_confirmado_en_custodia'
  AND (pago_estado IS NULL OR pago_estado='pendiente');
UPDATE servicios_activos SET pago_estado='pendiente' WHERE pago_estado IS NULL;
UPDATE servicios_activos SET payout_estado='pendiente' WHERE payout_estado IS NULL;

ALTER TABLE servicios_activos ALTER COLUMN pago_estado SET DEFAULT 'pendiente';
ALTER TABLE servicios_activos ALTER COLUMN pago_estado SET NOT NULL;
ALTER TABLE servicios_activos ALTER COLUMN payout_estado SET DEFAULT 'pendiente';
ALTER TABLE servicios_activos ALTER COLUMN payout_estado SET NOT NULL;

DO $migration$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname='servicios_activos_pago_estado_check') THEN
    ALTER TABLE servicios_activos ADD CONSTRAINT servicios_activos_pago_estado_check
      CHECK (pago_estado IN ('pendiente','en_revision','confirmado','rechazado'));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname='servicios_activos_payout_estado_check') THEN
    ALTER TABLE servicios_activos ADD CONSTRAINT servicios_activos_payout_estado_check
      CHECK (payout_estado IN ('pendiente','enviado','confirmado','legacy'));
  END IF;
END $migration$;

ALTER TABLE servicios_activos ADD COLUMN IF NOT EXISTS comprobante_pago_cliente TEXT;
ALTER TABLE servicios_activos ADD COLUMN IF NOT EXISTS payout_comprobante TEXT;
ALTER TABLE servicios_activos ADD COLUMN IF NOT EXISTS payout_enviado_at TIMESTAMP;
ALTER TABLE servicios_activos ADD COLUMN IF NOT EXISTS payout_confirmado_at TIMESTAMP;
CREATE INDEX IF NOT EXISTS idx_servicios_pago_estado ON servicios_activos(pago_estado);
CREATE INDEX IF NOT EXISTS idx_servicios_payout_estado ON servicios_activos(payout_estado);

ALTER TABLE servicios_activos ALTER COLUMN estado_seguimiento SET DEFAULT 'pendiente_pago';

