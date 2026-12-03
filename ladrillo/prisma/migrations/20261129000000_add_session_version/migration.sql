-- Permite revocar los JWT de una cuenta sin alterar sus conexiones externas.
ALTER TABLE "usuario" ADD COLUMN "session_version" INTEGER NOT NULL DEFAULT 0;
