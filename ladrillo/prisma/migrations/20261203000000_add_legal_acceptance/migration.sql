-- Conserva la versión aceptada junto con la fecha asignada por el servidor de base de datos.
-- No se crean registros para cuentas anteriores ni se modifican sus datos.
CREATE TABLE "aceptacion_legal" (
    "id_aceptacion" TEXT NOT NULL,
    "id_usuario" TEXT NOT NULL,
    "version_privacidad" VARCHAR(30) NOT NULL,
    "version_condiciones" VARCHAR(30) NOT NULL,
    "aceptado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "aceptacion_legal_pkey" PRIMARY KEY ("id_aceptacion")
);
CREATE INDEX "aceptacion_legal_id_usuario_idx" ON "aceptacion_legal"("id_usuario");
ALTER TABLE "aceptacion_legal" ADD CONSTRAINT "aceptacion_legal_id_usuario_fkey"
    FOREIGN KEY ("id_usuario") REFERENCES "usuario"("id_usuario") ON DELETE CASCADE ON UPDATE CASCADE;
