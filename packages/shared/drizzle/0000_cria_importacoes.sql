CREATE TYPE "public"."status_importacao" AS ENUM('na_fila', 'processando', 'concluida', 'falhou');--> statement-breakpoint
CREATE TABLE "importacoes" (
	"id" uuid PRIMARY KEY NOT NULL,
	"nome_arquivo" text NOT NULL,
	"status" "status_importacao" NOT NULL,
	"motivo_falha" text,
	"criada_em" timestamp with time zone DEFAULT now() NOT NULL
);
