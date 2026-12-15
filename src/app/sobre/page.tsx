import Link from "next/link";

const libraries = [
  {
    name: "Next.js e React",
    url: "https://nextjs.org/",
    purpose: "estrutura do site e interface interativa",
  },
  {
    name: "next-themes",
    url: "https://github.com/pacocoursey/next-themes",
    purpose: "preferência de tema",
  },
  {
    name: "GitHub GraphQL API",
    url: "https://docs.github.com/en/graphql",
    purpose: "origem dos dados do perfil e do calendário",
  },
  { name: "Tone.js", url: "https://tonejs.github.io/", purpose: "síntese e reprodução de áudio" },
  {
    name: "midi-writer-js",
    url: "https://github.com/grimmdude/MidiWriterJS",
    purpose: "geração de arquivos MIDI",
  },
  { name: "nuqs", url: "https://nuqs.dev/", purpose: "sincronização dos controles com a URL" },
  {
    name: "Tailwind CSS",
    url: "https://tailwindcss.com/",
    purpose: "estilos e adaptação para telas menores",
  },
  {
    name: "shadcn/ui e Base UI",
    url: "https://ui.shadcn.com/",
    purpose: "componentes da interface",
  },
  { name: "Sonner", url: "https://sonner.emilkowal.ski/", purpose: "avisos de ações" },
  { name: "Zod", url: "https://zod.dev/", purpose: "validação de dados" },
  {
    name: "Upstash Redis e Ratelimit",
    url: "https://upstash.com/",
    purpose: "limite de consultas em produção",
  },
  { name: "Lucide", url: "https://lucide.dev/", purpose: "ícones" },
];

export default function AboutPage() {
  return (
    <main
      className="safe-area-page min-h-screen px-4 py-8 sm:px-8 sm:py-12"
      style={{ background: "var(--background)", color: "var(--foreground)" }}
    >
      <div className="mx-auto grid w-full max-w-4xl gap-7">
        <header
          className="grid gap-3 rounded-2xl border p-5 sm:p-8"
          style={{ borderColor: "var(--border)" }}
        >
          <p className="font-mono text-xs tracking-[0.12em] text-[var(--text-secondary)] uppercase">
            commiTune · projeto independente
          </p>
          <h1 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">
            Sobre o commiTune
          </h1>
          <p className="max-w-2xl text-base leading-7 text-[var(--text-secondary)]">
            O commiTune transforma a atividade do gráfico de contribuições do GitHub em música.
            Escolha um modo, ajuste os sons, pinte a grade e compartilhe a configuração pela URL.
          </p>
        </header>

        <section
          className="grid gap-3 rounded-2xl border p-5 sm:p-7"
          style={{ background: "var(--surface)", borderColor: "var(--border)" }}
          aria-labelledby="data-title"
        >
          <h2 id="data-title" className="font-display text-2xl font-semibold">
            Dados e privacidade
          </h2>
          <p className="leading-7 text-[var(--text-secondary)]">
            Quando você informa um usuário, o commiTune consulta no GitHub o login, o nome público,
            o avatar e o calendário de contribuições do último ano. O calendário fornece datas,
            quantidades e níveis de atividade; o aplicativo não solicita nomes de repositórios,
            mensagens de commit ou código.
          </p>
          <p className="leading-7 text-[var(--text-secondary)]">
            O GitHub pode incluir no calendário contagens anonimizadas de contribuições privadas se
            a pessoa tiver ativado essa opção no perfil. O commiTune recebe apenas a grade agregada,
            sem detalhes sobre essas contribuições.{" "}
            <a
              className="underline underline-offset-4"
              href="https://docs.github.com/en/account-and-profile/reference/profile-contributions-reference#private-contributions"
              target="_blank"
              rel="noopener noreferrer"
            >
              Saiba como o GitHub exibe contribuições privadas.
            </a>
          </p>
          <p className="leading-7 text-[var(--text-secondary)]">
            Não há conta de usuário nem banco de dados de perfis. A grade consultada fica
            temporariamente no cache do Next.js, que é renovado periodicamente para evitar repetir a
            chamada ao GitHub. O tema escolhido pode ser salvo no armazenamento local do seu
            navegador. Em produção, o IP da solicitação é usado pelo Upstash Redis para aplicar o
            limite de consultas: até 30 por minuto, em uma janela de um minuto.
          </p>
          <p className="leading-7 text-[var(--text-secondary)]">
            Algumas configurações musicais são incluídas na URL para permitir o compartilhamento. O
            link pode ser copiado, enviado e acessado por outras pessoas.
          </p>
        </section>

        <section
          className="grid gap-3 rounded-2xl border p-5 sm:p-7"
          style={{ background: "var(--surface)", borderColor: "var(--border)" }}
          aria-labelledby="independence-title"
        >
          <h2 id="independence-title" className="font-display text-2xl font-semibold">
            Um projeto independente
          </h2>
          <p className="leading-7 text-[var(--text-secondary)]">
            commiTune não é afiliado, patrocinado nem endossado pelo GitHub. GitHub é uma marca de
            seus respectivos proprietários; o nome é usado apenas para identificar a origem dos
            dados consultados.
          </p>
          <p className="leading-7 text-[var(--text-secondary)]">
            Criado por{" "}
            <a
              className="font-medium underline underline-offset-4"
              href="https://lucianakyoko.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Luciana Kyoko — portfólio
            </a>
            .
          </p>
        </section>

        <section
          className="grid gap-4 rounded-2xl border p-5 sm:p-7"
          style={{ background: "var(--surface)", borderColor: "var(--border)" }}
          aria-labelledby="credits-title"
        >
          <h2 id="credits-title" className="font-display text-2xl font-semibold">
            Créditos
          </h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {libraries.map((library) => (
              <li key={library.name} className="grid gap-1">
                <a
                  className="font-medium underline underline-offset-4"
                  href={library.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {library.name}
                </a>
                <span className="text-sm text-[var(--text-secondary)]">{library.purpose}</span>
              </li>
            ))}
          </ul>
        </section>

        <footer className="border-t pt-4 text-sm" style={{ borderColor: "var(--border)" }}>
          <Link className="text-[var(--text-secondary)] underline underline-offset-4" href="/">
            Voltar para o início
          </Link>
        </footer>
      </div>
    </main>
  );
}
