-- CreateEnum
CREATE TYPE "StatusEdital" AS ENUM ('ABERTO', 'ENCERRADO', 'SEM_PRAZO');

-- CreateEnum
CREATE TYPE "Classificacao" AS ENUM ('ALTA', 'MEDIA', 'BAIXA');

-- CreateTable
CREATE TABLE "Edital" (
    "id" INTEGER NOT NULL,
    "orgao" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "link" TEXT NOT NULL,
    "prazoTexto" TEXT NOT NULL,
    "prazoFim" TIMESTAMP(3),
    "status" "StatusEdital" NOT NULL,
    "valorTexto" TEXT NOT NULL,
    "objeto" TEXT NOT NULL,
    "publicoAlvo" TEXT NOT NULL,
    "resumo" TEXT,
    "requisitos" JSONB NOT NULL,
    "tipoEdital" TEXT NOT NULL,
    "coletadoEm" TIMESTAMP(3) NOT NULL,
    "analisadoEm" TIMESTAMP(3),

    CONSTRAINT "Edital_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DadosPessoais" (
    "id" SERIAL NOT NULL,
    "ideiaId" INTEGER NOT NULL,
    "cpf" TEXT,
    "nome" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "telefone" TEXT NOT NULL,
    "criadaEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DadosPessoais_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Ideia" (
    id SERIAL NOT NULL,
    "tipoProponente" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "descricao" TEXT NOT NULL,
    "area" TEXT NOT NULL,
    "estagio" TEXT NOT NULL,
    "cidadeUf" TEXT NOT NULL,
    "consentimentoLgpd" BOOLEAN NOT NULL,
    "criadaEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "statusComercial" TEXT NOT NULL DEFAULT 'novo',

    CONSTRAINT "Ideia_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Match" (
    "id" SERIAL NOT NULL,
    "ideiaId" INTEGER NOT NULL,
    "editalId" INTEGER NOT NULL,
    "nota" INTEGER NOT NULL,
    "classificacao" "Classificacao" NOT NULL,
    "justificativa" TEXT NOT NULL,
    "pontosAConfirmar" JSONB NOT NULL,

    CONSTRAINT "Match_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EmailEnviado" (
    "id" SERIAL NOT NULL,
    "matchId" INTEGER NOT NULL,
    "assunto" TEXT NOT NULL,
    "corpo" TEXT NOT NULL,
    "enviadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EmailEnviado_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Edital_id_key" ON "Edital"("id");

-- CreateIndex
CREATE UNIQUE INDEX "DadosPessoais_ideiaId_key" ON "DadosPessoais"("ideiaId");

-- CreateIndex
CREATE UNIQUE INDEX "Match_ideiaId_editalId_key" ON "Match"("ideiaId", "editalId");

-- CreateIndex
CREATE UNIQUE INDEX "EmailEnviado_matchId_key" ON "EmailEnviado"("matchId");

-- AddForeignKey
ALTER TABLE "DadosPessoais" ADD CONSTRAINT "DadosPessoais_ideiaId_fkey" FOREIGN KEY ("ideiaId") REFERENCES "Ideia"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Match" ADD CONSTRAINT "Match_ideiaId_fkey" FOREIGN KEY ("ideiaId") REFERENCES "Ideia"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Match" ADD CONSTRAINT "Match_editalId_fkey" FOREIGN KEY ("editalId") REFERENCES "Edital"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EmailEnviado" ADD CONSTRAINT "EmailEnviado_matchId_fkey" FOREIGN KEY ("matchId") REFERENCES "Match"("id") ON DELETE CASCADE ON UPDATE CASCADE;
