import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'

export default function Privacidade() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main id="main-content" className="flex-1 pt-32 pb-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <span className="eyebrow eyebrow-dot">Documento legal</span>
          <h1 className="mt-4 mb-8 font-serif text-4xl font-semibold text-ink md:text-5xl">
            Política de Privacidade
          </h1>

          <div className="card-surface p-8 leading-relaxed text-soft md:p-12">
            <p className="mb-6">
              Esta política de privacidade explica como a plataforma <strong>Ideias × Editais</strong>
              coleta, usa, armazena e protege seus dados pessoais, em conformidade com a
              Lei Geral de Proteção de Dados (LGPD — Lei nº 13.709/2018).
            </p>

            <h2 className="font-serif text-xl mt-8 mb-3 text-[var(--text)]">1. Quem somos</h2>
            <p className="mb-4">
              Somos uma plataforma gratuita e aberta para a comunidade, que conecta
              ideias de projetos a editais de fomento. Não cobramos success fee nem
              qualquer taxa dos usuários.
            </p>

            <h2 className="font-serif text-xl mt-8 mb-3 text-[var(--text)]">2. Dados coletados</h2>
            <p className="mb-4">
              Ao cadastrar uma ideia, coletamos:
            </p>
            <ul className="list-disc list-inside mb-4 space-y-2">
              <li><strong>Dados do projeto:</strong> título, descrição, área, estágio, cidade/UF, tipo de proponente.</li>
              <li><strong>Dados pessoais:</strong> nome, e-mail, telefone e CPF (opcional). Esses dados são armazenados em uma tabela separada dos dados da ideia, conforme princípio de minimização de dados.</li>
              <li><strong>Consentimento LGPD:</strong> registro de que você concorda com o uso dos seus dados para matching e contato.</li>
            </ul>

            <h2 className="font-serif text-xl mt-8 mb-3 text-[var(--text)]">3. Finalidade do uso</h2>
            <p className="mb-4">
              Seus dados são usados para:
            </p>
            <ul className="list-disc list-inside mb-4 space-y-2">
              <li>Cruzar sua ideia com editais abertos (matching).</li>
              <li>Enviar notificações por e-mail quando houver compatibilidade de alta ou média afinidade.</li>
              <li>Permitir que nossa equipe entre em contato para apoiar na estruturação de projetos (opcional).</li>
            </ul>

            <h2 className="font-serif text-xl mt-8 mb-3 text-[var(--text)]">4. Compartilhamento</h2>
            <p className="mb-4">
              Nós <strong>não vendemos, alugamos nem compartilhamos</strong> seus dados pessoais com terceiros.
              Seus dados de contato são usados apenas para enviar notificações de matching.
            </p>

            <h2 className="font-serif text-xl mt-8 mb-3 text-[var(--text)]">5. Retenção de dados</h2>
            <p className="mb-4">
              Dados de ideias cadastradas são retidos enquanto a plataforma estiver ativa.
              Seus dados pessoais podem ser excluídos a qualquer momento, conforme seção 6.
            </p>

            <h2 className="font-serif text-xl mt-8 mb-3 text-[var(--text)]">6. Seus direitos (LGPD)</h2>
            <p className="mb-4">
              Você pode, a qualquer momento:
            </p>
            <ul className="list-disc list-inside mb-4 space-y-2">
              <li>Acessar seus dados pessoais.</li>
              <li>Corrigir dados incompletos, inexatos ou desatualizados.</li>
              <li>Solicitar a exclusão de seus dados pessoais (direito ao esquecimento).</li>
              <li>Revogar o consentimento.</li>
              <li>Opor-se ao tratamento quando houver fundamento legítimo.</li>
            </ul>
            <p className="mb-4">
              Para exercer esses direitos, entre em contato conosco por e-mail ou use o
              formulário de exclusão de dados pessoais disponível na área administrativa.
            </p>

            <h2 className="font-serif text-xl mt-8 mb-3 text-[var(--text)]">7. Segurança</h2>
            <p className="mb-4">
              Adotamos medidas técnicas e organizacionais adequadas para proteger seus
              dados contra acessos não autorizados, alteração, divulgação ou destruição.
              Dados pessoais são armazenados separadamente dos dados da ideia.
            </p>

            <h2 className="font-serif text-xl mt-8 mb-3 text-[var(--text)]">8. Cookies</h2>
            <p className="mb-4">
              Usamos cookies apenas para autenticação de administradores (sessão de login).
              Não usamos cookies de rastreamento nem publicidade.
            </p>

            <h2 className="font-serif text-xl mt-8 mb-3 text-[var(--text)]">9. Contato</h2>
            <p className="mb-4">
              Para dúvidas sobre esta política ou sobre seus dados, entre em contato:
            </p>
            <p className="mb-4">
              E-mail: <a href="mailto:privacidade@editaisxideias.com.br" className="text-[var(--primary)] hover:underline">privacidade@editaisxideias.com.br</a>
            </p>

            <p className="mt-8 text-xs text-[var(--soft)] text-center">
              Última atualização: 01 de dezembro de 2026.
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
