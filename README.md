# commiTune

O commiTune transforma o gráfico de contribuições públicas do GitHub em música. Informe um nome de usuário, escolha como a grade será lida, ajuste os sons e toque. Também é possível pintar a grade, compartilhar a configuração pela URL e baixar a sequência em MIDI.

![Tela inicial do commiTune com a grade de exemplo e os controles do player](commitune-home.png)

## Começar

### Requisitos

- Node.js `26.14.0` (versão definida em `.nvmrc`)
- pnpm `11.16.0` (versão definida em `package.json`)
- Um token do GitHub para carregar perfis. A grade de exemplo funciona sem token.

### Instalar e iniciar

```bash
git clone https://github.com/lucianakyoko/commit-tune.git
cd commit-tune
corepack enable
pnpm install --frozen-lockfile
```

Copie o arquivo de ambiente de exemplo. No macOS, Linux ou Git Bash:

```bash
cp .env.example .env.local
```

No PowerShell:

```powershell
Copy-Item .env.example .env.local
```

Preencha as variáveis necessárias em `.env.local` e inicie o servidor:

```bash
pnpm dev
```

Abra [http://localhost:3000](http://localhost:3000). A tela inicial inclui uma grade simulada para experimentar sem consultar o GitHub.

## Variáveis de ambiente

| Variável                   | Necessária           | Uso                                                                                                                       |
| -------------------------- | -------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `GITHUB_TOKEN`             | Para carregar perfis | Token usado no servidor para consultar a API GraphQL do GitHub. Não use o prefixo `NEXT_PUBLIC_` nem compartilhe o valor. |
| `NEXT_PUBLIC_SITE_URL`     | Não                  | URL pública usada em metadados e links absolutos. No desenvolvimento, use `http://localhost:3000`.                        |
| `UPSTASH_REDIS_REST_URL`   | Em produção          | URL REST do Redis Upstash para limitar consultas por IP.                                                                  |
| `UPSTASH_REDIS_REST_TOKEN` | Em produção          | Token REST do Redis Upstash. Mantenha-o apenas no servidor.                                                               |

O limitador Upstash fica desativado no desenvolvimento quando as duas variáveis não estão definidas. Em produção, configure ambas para habilitar a rota de perfis. Consulte `.env.example` para os nomes e valores iniciais.

## Comandos

| Comando             | Descrição                                          |
| ------------------- | -------------------------------------------------- |
| `pnpm dev`          | Inicia o servidor de desenvolvimento.              |
| `pnpm build`        | Gera o build de produção.                          |
| `pnpm start`        | Inicia o build de produção.                        |
| `pnpm lint`         | Executa o ESLint.                                  |
| `pnpm format:check` | Confere a formatação com Prettier.                 |
| `pnpm format`       | Formata os arquivos com Prettier.                  |
| `pnpm typecheck`    | Gera os tipos do Next.js e executa o TypeScript.   |
| `pnpm test`         | Executa os testes unitários com Vitest.            |
| `pnpm test:watch`   | Executa Vitest em modo de observação.              |
| `pnpm e2e`          | Executa os fluxos de ponta a ponta com Playwright. |

Para executar os testes de ponta a ponta pela primeira vez, instale o Chromium do Playwright:

```bash
pnpm exec playwright install chromium
```

## Arquitetura resumida

- `src/app/` contém as rotas Next.js: landing page, página de perfil, estados de carregamento/erro e a página Sobre.
- `src/components/player/` implementa o player no cliente, a grade, os controles de som, o transporte e o compartilhamento.
- `src/lib/github/` valida nomes e respostas e consulta a API GraphQL do GitHub no servidor.
- `src/lib/music/` converte contribuições em sequências, notas e ritmos.
- `src/lib/audio/` carrega o mecanismo baseado em Tone.js somente quando a pessoa inicia a reprodução.
- `src/lib/export/` gera os arquivos MIDI.
- `src/lib/config.ts` sincroniza as opções compartilháveis com os parâmetros da URL.
- `src/lib/ratelimit.ts` aplica o limite de consultas por IP com Upstash em produção.

O site não exige conta nem login de quem o utiliza. O único token, `GITHUB_TOKEN`, pertence à aplicação e é usado no servidor para ler dados públicos.

O repositório valida as mudanças com GitHub Actions e usa hooks locais para conferir arquivos staged e mensagens de commit.

## Mais informações

- [Especificação do projeto](docs/spec.md)
- [Repositório no GitHub](https://github.com/lucianakyoko/commit-tune)
