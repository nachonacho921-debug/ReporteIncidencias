-- Ziven Incident - esquema para Supabase PostgreSQL
-- Ejecutar en: Supabase > SQL Editor

CREATE TABLE IF NOT EXISTS usuarios (
  id             INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nombre         VARCHAR(100) NOT NULL,
  email          VARCHAR(150) NOT NULL UNIQUE,
  password_hash  TEXT         NOT NULL,
  rol            VARCHAR(20)  NOT NULL CHECK (rol IN ('reportante', 'admin')),
  fecha_creacion TIMESTAMPTZ  NOT NULL DEFAULT now()
);

-- Cuenta de administrador única: solo puede existir una fila con rol = 'admin'
CREATE UNIQUE INDEX IF NOT EXISTS uq_usuarios_un_solo_admin
  ON usuarios (rol) WHERE rol = 'admin';

-- Los técnicos son registros informativos, NO usuarios del sistema
CREATE TABLE IF NOT EXISTS tecnicos (
  id           INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nombre       VARCHAR(100) NOT NULL,
  especialidad VARCHAR(100) NOT NULL
);

CREATE TABLE IF NOT EXISTS incidencias (
  id                  INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  titulo              VARCHAR(150) NOT NULL,
  descripcion         TEXT         NOT NULL,
  ubicacion           VARCHAR(150) NOT NULL,
  categoria           VARCHAR(50)  NOT NULL,
  prioridad           VARCHAR(20)  NOT NULL CHECK (prioridad IN ('Baja', 'Media', 'Alta', 'Crítica')),
  estado              VARCHAR(20)  NOT NULL DEFAULT 'Reportada'
                      CHECK (estado IN ('Reportada', 'Asignada', 'En proceso', 'Resuelta')),
  reportante_id       INTEGER      NOT NULL REFERENCES usuarios (id) ON DELETE RESTRICT,
  tecnico_id          INTEGER      REFERENCES tecnicos (id) ON DELETE RESTRICT,
  fecha_creacion      TIMESTAMPTZ  NOT NULL DEFAULT now(),
  fecha_actualizacion TIMESTAMPTZ  NOT NULL DEFAULT now(),
  fecha_resolucion    TIMESTAMPTZ,

  -- Red de seguridad a nivel de base de datos (la validación principal está en el backend)
  CONSTRAINT chk_tecnico_segun_estado
    CHECK (estado = 'Reportada' OR tecnico_id IS NOT NULL),
  CONSTRAINT chk_fecha_resolucion
    CHECK ((estado = 'Resuelta' AND fecha_resolucion IS NOT NULL)
        OR (estado <> 'Resuelta' AND fecha_resolucion IS NULL))
);

CREATE INDEX IF NOT EXISTS idx_incidencias_reportante ON incidencias (reportante_id);
CREATE INDEX IF NOT EXISTS idx_incidencias_tecnico    ON incidencias (tecnico_id);
CREATE INDEX IF NOT EXISTS idx_incidencias_estado     ON incidencias (estado);
CREATE INDEX IF NOT EXISTS idx_incidencias_creacion   ON incidencias (fecha_creacion DESC);

CREATE TABLE IF NOT EXISTS historial_estados (
  id              INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  incidencia_id   INTEGER     NOT NULL REFERENCES incidencias (id) ON DELETE CASCADE,
  estado_anterior VARCHAR(20) NOT NULL
                  CHECK (estado_anterior IN ('Reportada', 'Asignada', 'En proceso', 'Resuelta')),
  estado_nuevo    VARCHAR(20) NOT NULL
                  CHECK (estado_nuevo IN ('Reportada', 'Asignada', 'En proceso', 'Resuelta')),
  usuario_id      INTEGER     NOT NULL REFERENCES usuarios (id) ON DELETE RESTRICT,
  fecha_cambio    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_historial_incidencia ON historial_estados (incidencia_id);

-- Seguridad: bloquea el acceso directo vía la API pública de Supabase (PostgREST).
-- El backend se conecta con el rol postgres, que no se ve afectado por RLS.
ALTER TABLE usuarios          ENABLE ROW LEVEL SECURITY;
ALTER TABLE tecnicos          ENABLE ROW LEVEL SECURITY;
ALTER TABLE incidencias       ENABLE ROW LEVEL SECURITY;
ALTER TABLE historial_estados ENABLE ROW LEVEL SECURITY;
