# Análise Estratégica — Juriz

Fonte: subagente juriz (Nemotron 3 Ultra 550B), 30/11/2026.

## 1. Viabilidade Financeira (10–15% sobre valor aprovado)

| Valor do Edital | Comissão 10% | Comissão 15% |
|-----------------|--------------|--------------|
| R$ 100.000      | R$ 10.000    | R$ 15.000    |
| R$ 300.000      | R$ 30.000    | R$ 45.000    |
| R$ 1.000.000    | R$ 100.000   | R$ 150.000   |
| R$ 5.000.000    | R$ 500.000   | R$ 750.000   |

Cenários de sustentabilidade (custo fixo R$ 30k/mês = R$ 360k/ano):
- Ticket R$ 300k @ 12% → 10 deals/ano para break-even
- Ticket R$ 1M @ 12% → 3 deals/ano para break-even
- Ticket R$ 5M @ 12% → 1 deal/ano para break-even

> Conclusão: o jogo é qualidade de pipeline, não volume.

## 2. Prioridade de Produto

**Essencial agora:** qualificação rigorosa de entrada, gestão de dealflow (kanban), documentação padronizada + checklist de compliance, contrato de intermediação assinado digitalmente antes de qualquer trabalho, dashboard de status para o proponente.

**Pode esperar:** front público bonito, marketplace aberto, cadastro self-service elaborado, app mobile, chat, blog, SEO.

> O front público pode esperar. A porta de entrada é comercial/qualificação, não autoatendimento.

## 3. Fluxo Intermediário Ideal

Público cadastra → Matching IA → Triagem (>100k?) → Gestor de Dealflow entra em contato → Qualificação profunda → Termo de Intermediação + Success Fee (assinatura digital) → Equipe estrutura projeto → Submissão → Acompanhamento → Edital aprovado → Cobrança da comissão (5 dias úteis após assinatura do contrato).

## 4. Cláusulas Contratuais Essenciais

1. Exclusividade (12–18 meses) para aquele edital/projeto
2. Definição clara de "aprovado" (contrato assinado com o órgão, não apenas classificado)
3. Vencimento da comissão: na assinatura do contrato com o órgão concedente
4. Pagamento: em até 5 dias úteis após assinatura
5. Multa por fechamento direto: 1,5x a comissão + honorários
6. Não-circunvenção (não usar estruturação para contratar direto)
7. Responsabilidade por documentos (proponente garante veracidade)
8. Rescisão com fee de estruturação (R$ 5–10k não reembolsável)
9. Confidencialidade e LGPD
10. Foro da empresa

## 5. Métricas Reais (KPIs)

| Métrica | Meta Inicial |
|---------|--------------|
| Comissão média por deal | ≥ R$ 80k |
| Tempo médio para faturar | ≤ 270 dias |
| LTV por proponente | ≥ 2x comissão do 1º deal |
| Break-even anual | Custo fixo / comissão média |
| Taxa de conversão pipeline → termo | ≥ 40% |
| Taxa de aprovação pós-submissão | ≥ 60% |
| CAC por deal | ≤ 15% da comissão média |

## 6. Recomendação Final (modelo anterior)

**O único passo mais importante agora:** estruturar e validar 3 deals-piloto reais (termo assinado + retainer pago) antes de escrever mais código de plataforma. O motor de receita deve ser validado manualmente; a plataforma escala depois.

---

## 7. Modelo FREE para a Comunidade (atualizado)

A plataforma é **gratuita e aberta** para qualquer pessoa da comunidade usar livremente. Não há cobrança de success fee, assinatura ou qualquer custo para o usuário.

**Implicações:**
- Prioridade muda de "qualificação comercial rígida" para "acesso democrático e simples".
- O matching IA e o cadastro são o core do produto; não há funil de venda obrigatório.
- A equipe da empresa pode entrar em contato opcionalmente para apoiar, mas não é requisito para usar.
- Sustentação: custo operacional da empresa (não cobrado dos usuários).

---

## 8. LGPD — Requisitos para Implementação (conforme Juriz)

### 8.1 Separação de Dados
- **Tabela `Ideia`**: apenas dados do projeto (título, descrição, área, estágio, cidade/UF, tipo proponente, consentimento LGPD, datas, status comercial). **NÃO armazena** nome, e-mail, telefone, CPF.
- **Tabela `DadosPessoais`**: id, ideiaId (@unique), cpf, nome, email, telefone, criadaEm. Vinculada 1:1 com a ideia.

### 8.2 Consentimento
- Checkbox LGPD **obrigatório** no cadastro de ideia.
- Consentimento granular: o usuário concorda que seus dados pessoais sejam usados para matching e contato pela equipe (se aplicável).
- Não é possível cadastrar ideia sem marcar o consentimento.

### 8.3 Direito ao Esquecimento (Apagar Dados)
- Endpoint `DELETE /api/ideias/[id]/dados-pessoais` (protegido por login admin ou solicitado pelo titular via e-mail).
- Ao excluir: remove da tabela `DadosPessoais`. A ideia pode ser mantida anonimizada (sem vínculo pessoal) ou excluída totalmente, conforme escolha do titular.
- Log de auditoria: quem excluiu, quando, por quê.

### 8.4 Retenção
- Leads não convertidos: 12 meses (legítimo interesse).
- Caso haja termo/contrato futuro: 5 anos após encerramento (obrigação legal/fiscal).

### 8.5 Transparência
- Página `/privacidade` com política de privacidade clara: o que é coletado, por que, por quanto tempo, como excluir.
- Link no rodapé de todas as páginas.

### 8.6 Dados Sensíveis
- CPF só é coletado se estritamente necessário para o matching/edi­tal. Caso contrário, campo opcional.
- Nunca expor e-mail/telefone/CPF em rotas públicas (lista de editais, detalhe de ideia pública).

