# commiTune: Documento de Projeto

> Versão 0.3 · 9 de dezembro de 2026 · Pronto para iniciar o desenvolvimento
> Idioma da interface: pt-BR (inglês na Fase 4)

---

## 1. Visão geral

**O que é.** Um site onde qualquer pessoa digita um usuário do GitHub e ouve o próprio gráfico de contribuições como música. Cada quadradinho do gráfico vira som. A pessoa escolhe como a grade é lida, a escala, o tom, o timbre e o andamento, e pode compartilhar o link com a música exatamente como configurou.

**Para quem.** Desenvolvedores curiosos. O uso é lúdico: ver (e ouvir) como o ritmo de trabalho de um ano se reflete em tom musical.

**Princípios.**

1. **Inútil de propósito, impecável na execução.** O valor é o encanto, então som e visual precisam ser bons.
2. **Link é o produto.** Toda configuração vive na URL. Colar o link no X, WhatsApp ou LinkedIn mostra a grade da pessoa numa imagem de pré-visualização.
3. **Zero armazenamento de dados pessoais.** Só lemos dados públicos do GitHub, cacheamos por algumas horas e não guardamos nada.
4. **Núcleo musical puro e testável.** A regra "grade vira notas" não depende de navegador, áudio nem React.

**Fora de escopo (por enquanto).** Autenticação de qualquer tipo (o site não pede login nem conta), banco de dados, ranking entre usuários, upload de áudio, edição de arranjos.

**Nome.** O projeto se chama **commiTune** (com o T maiúsculo, só na grafia de exibição). Em repositório, pacote npm, pasta, domínio e `User-Agent` usa-se `commitune`, tudo minúsculo, porque nomes de pacote e de repositório não aceitam maiúsculas.

**Terminologia.** Neste documento, **`username`** é o nome de usuário público do GitHub que a pessoa digita na tela inicial (por exemplo, `torvalds`). **Não existe login, senha, conta nem autenticação para quem usa o site.** A única credencial do projeto é o `GITHUB_TOKEN`, que pertence ao próprio site, fica só no servidor e serve para ler dados públicos.

**Protótipo de referência.** Existe um protótipo em HTML único, validado em conversa, que define as regras de mapeamento descritas na seção 9. Ele não será reaproveitado como código, mas é a especificação de comportamento.

---

## 2. Escopo e roadmap

### MVP (Fases 0 a 3)

- Página inicial com campo de usuário e um exemplo tocando.
- Página `/u/[username]` com grade, player e controles.
- Três modos de leitura: piano roll, dia a dia e bateria.
- Sete escalas, 12 tons, 3 registros, 5 timbres, andamento, reverb e volume.
- Pintar a grade à mão (modo "brincar", sem alterar os dados reais).
- Link compartilhável com configuração na URL e imagem de pré-visualização dinâmica.
- Exportar MIDI.
- Tema claro e escuro, responsivo, acessível por teclado.

### Depois do MVP (Fases 4 e 5)

- Escolher o ano (histórico).
- Exportar WAV/MP3 (render offline).
- Modo "dia a dia" usando a contagem real de commits (não só os 5 níveis).
- Internacionalização (pt-BR e en).
- Comparar dois usuários lado a lado (duas vozes).

### Plano por fases

Cada fase é detalhada, commit a commit, na seção 18.

| Fase | Entrega | Pronto quando |
| --- | --- | --- |
| 0. Fundação | Repositório, stack, lint, formatação, CI, deploy de "hello world" | Push na `main` publica na Vercel com CI verde |
| 1. Núcleo | `lib/music` completo com testes; `lib/github` com cache | Testes passam; `fetchGrid("torvalds")` devolve a grade |
| 2. Player | Canvas, engine de áudio, controles, três modos | Tocar um usuário real do início ao fim, sem falhas, no desktop |
| 3. Compartilhar | Rotas `/u/[username]`, URL como estado, OG image, export MIDI, polimento mobile | Link colado em rede social mostra a grade; funciona no iOS e Android |
| 4. Ampliar | Escolha de ano, i18n, WAV | Critérios definidos ao iniciar a fase |
| 5. Extras | Duelo de usuários, contagem real no modo dia a dia | Opcional |

---

## 3. Stack tecnológica

Versões verificadas em 9/12/2026. Fixe tudo no lockfile e atualize por PR automatizado (seção 15).

| Camada | Tecnologia | Papel no projeto |
| --- | --- | --- |
| Framework | **Next.js 16.5** (App Router, Turbopack, Cache Components) | Páginas, rotas de API, imagem OG, cache |
| UI base | **React 19** (vem com o Next) | Componentes |
| Linguagem | **TypeScript** em modo `strict` | Tipagem de ponta a ponta |
| Estilos | **Tailwind CSS v4** | Utilitários, tokens de tema em CSS |
| Componentes | **shadcn/ui** (CLI atual, já em Tailwind v4 e React 19) | Select, Slider, Tabs, Toggle, Dialog etc. |
| Animações | **tw-animate-css** | Substitui `tailwindcss-animate`, que foi descontinuado |
| Ícones | **lucide-react** | Ícones |
| Validação | **zod** | Validar nome de usuário, query string e resposta do GitHub |
| Estado na URL | **nuqs** | Estado tipado nos search params |
| Áudio | **Tone.js** (carregado sob demanda) | Agendador, sintetizadores, reverb |
| MIDI | **midi-writer-js** | Exportar a sequência como `.mid` |
| Dados | **GitHub GraphQL API v4** via `fetch` nativo | Calendário de contribuições |
| Testes | **Vitest** + Testing Library; **Playwright** | Unidade, componente, ponta a ponta |
| Qualidade | **ESLint** (flat config), **Prettier** + `prettier-plugin-tailwindcss`, **Husky** + **lint-staged** | Padronização |
| Limite de uso | **Upstash Redis** + `@upstash/ratelimit` (ou regras do WAF da Vercel) | Proteger o token do GitHub |
| Deploy | **Vercel** | Hospedagem |
| Observabilidade | Vercel Analytics e Speed Insights; Sentry (opcional) | Uso e erros |
| Dependências | **Renovate** ou Dependabot | PRs de atualização |
| Gerenciador | **pnpm** | Pacotes |
| Fontes | `next/font`: Space Grotesk (títulos), Inter (texto), JetBrains Mono (dados) | Tipografia |

**Observações importantes.**

- O Next.js lança **correções de segurança mensais em data programada**. A próxima está anunciada para 15/12/2026. Planeje atualizar a versão de patch logo após cada release.
- `next lint` foi descontinuado. Rode o ESLint diretamente (`eslint .`).
- Node: use a LTS atual e confira o campo `engines` do Next instalado (o Next 16 exige no mínimo Node 20.9).
- A API de cache do Next 16 usa `"use cache"`, `cacheLife` e `cacheTag`, habilitada por `cacheComponents: true` no `next.config`. Confira a documentação da versão instalada antes de implementar.

---

## 4. Setup do ambiente

### Pré-requisitos

- Node LTS atual, pnpm, Git.
- Conta GitHub (para o token) e conta Vercel (para o deploy).
- Conta Upstash (gratuita) se for usar limite de uso por Redis.

### Criar o projeto

```bash
pnpm create next-app@latest commitune \
  --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"
cd commitune

# shadcn/ui
pnpm dlx shadcn@latest init
pnpm dlx shadcn@latest add button select slider toggle-group tabs switch tooltip dialog textarea sonner card badge

# dependências de runtime
pnpm add zod nuqs tone midi-writer-js lucide-react server-only
pnpm add @upstash/redis @upstash/ratelimit

# desenvolvimento
pnpm add -D vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/jest-dom \
  @playwright/test prettier prettier-plugin-tailwindcss husky lint-staged
pnpm exec playwright install --with-deps chromium
pnpm exec husky init
```

Os prompts do `create-next-app` podem variar por versão. Aceite TypeScript, ESLint, Tailwind, App Router, `src/` e o alias `@/*`.

### Variáveis de ambiente (`.env.example`)

```bash
# Token do GitHub (somente servidor). Veja a seção 8.
GITHUB_TOKEN=

# URL pública do site, usada em links absolutos e imagem OG
NEXT_PUBLIC_SITE_URL=http://localhost:3000

# Limite de uso (opcional no desenvolvimento)
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=
```

Nunca prefixe `GITHUB_TOKEN` com `NEXT_PUBLIC_`. Importe o módulo que o usa com `import "server-only"` para o build falhar se ele vazar para o cliente.

### Scripts do `package.json`

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint .",
    "format": "prettier --write .",
    "format:check": "prettier --check .",
    "typecheck": "tsc --noEmit",
    "test": "vitest run",
    "test:watch": "vitest",
    "e2e": "playwright test"
  }
}
```

### Prettier (`.prettierrc`)

```json
{
  "semi": true,
  "singleQuote": false,
  "trailingComma": "all",
  "printWidth": 100,
  "plugins": ["prettier-plugin-tailwindcss"]
}
```

### lint-staged (`package.json`)

```json
{
  "lint-staged": {
    "*.{ts,tsx,js,mjs}": ["eslint --fix", "prettier --write"],
    "*.{json,md,css}": ["prettier --write"]
  }
}
```

Hook do Husky (`.husky/pre-commit`): `pnpm lint-staged && pnpm typecheck`.

---

## 5. Arquitetura

### Visão em camadas

```mermaid
flowchart LR
  U[Pessoa] -->|/u/username?config| P["page.tsx (Server Component)"]
  P --> G["lib/github: fetchGrid (cache)"]
  G -->|GraphQL| GH[(GitHub API)]
  P --> C["PlayerClient ('use client')"]
  C --> M["lib/music: buildSequence (puro)"]
  M --> E["lib/audio: engine (Tone.js)"]
  C --> V[GridCanvas]
  M --> X["lib/export: MIDI / WAV"]
  P --> O["opengraph-image.tsx"]
  O --> G
```

### Regras de dependência

| Módulo | Pode importar | Não pode importar |
| --- | --- | --- |
| `lib/music` | só TypeScript puro | DOM, Web Audio, React, Next |
| `lib/github` | `zod`, `server-only`, tipos de `lib/music` | React, DOM |
| `lib/audio` | `lib/music` (tipos), Tone.js | React, Next |
| `lib/export` | `lib/music`, `midi-writer-js` | React, DOM |
| `components/` | todos os `lib/*` (exceto `github`) | `lib/github` |
| `app/` (servidor) | `lib/github`, `lib/music` | `lib/audio` |

A regra mais importante: **`lib/music` é uma função pura**. Recebe a grade e a configuração e devolve uma lista de passos com eventos. Isso torna testes triviais, permite exportar MIDI sem tocar nada e permite renderizar áudio offline.

### Fronteira servidor/cliente

- **Servidor:** busca de dados, cache, validação do nome de usuário, imagem OG, limite de uso.
- **Cliente:** canvas, áudio, controles, estado de reprodução. Tudo o que depende de `window`, `AudioContext` ou clique da pessoa.
- A página `/u/[username]` busca a grade no servidor e a entrega como prop serializável para o componente de cliente `PlayerClient`. Assim o primeiro quadro já chega com a grade desenhada.

### Fluxo de dados

1. A pessoa abre `/u/maria?m=day&s=blues`.
2. O servidor valida `maria` (regex + zod) e `m`, `s` etc. (zod com valores padrão).
3. `fetchGrid("maria")` consulta o cache; em caso de falha, chama o GitHub GraphQL.
4. A página renderiza `PlayerClient` com a grade e a configuração inicial.
5. No primeiro clique em Tocar, o cliente importa o Tone.js dinamicamente, cria o `AudioContext` e inicia o agendador.
6. Mudanças nos controles atualizam a URL (via `nuqs`, sem recarregar) e a engine aplica a mudança ao vivo.

### Estado

| Estado | Onde vive | Motivo |
| --- | --- | --- |
| Configuração musical (modo, escala, tom, registro, timbre, andamento, reverb, volume) | **URL** (`nuqs`) | Compartilhável, recarregável, testável |
| Grade de dados reais | Prop do servidor | Imutável |
| Grade editada à mão (modo brincar) | `useState` no cliente | Efêmero; não vai para a URL no MVP |
| Reprodução (tocando, posição atual) | `useRef` + `useState` mínimo | Atualiza a 60 fps; evitar re-render pesado |
| Preferência de tema | `next-themes` ou `prefers-color-scheme` | Padrão |

---

## 6. Estrutura de pastas

```
commitune/
├─ src/
│  ├─ app/
│  │  ├─ layout.tsx                     # fontes, tema, metadata base
│  │  ├─ page.tsx                       # landing: campo de usuário + exemplo
│  │  ├─ u/[username]/
│  │  │  ├─ page.tsx                    # Server Component: busca dados
│  │  │  ├─ opengraph-image.tsx         # imagem de pré-visualização dinâmica
│  │  │  ├─ not-found.tsx               # usuário não existe
│  │  │  └─ error.tsx                   # falha do GitHub / limite de uso
│  │  ├─ api/contributions/[username]/route.ts   # JSON da grade (usado por troca de ano)
│  │  ├─ sobre/page.tsx                 # privacidade, créditos, aviso de marca
│  │  └─ globals.css                    # Tailwind v4, tokens de tema
│  ├─ components/
│  │  ├─ ui/                            # gerado pelo shadcn (não editar à mão sem motivo)
│  │  ├─ player/
│  │  │  ├─ PlayerClient.tsx
│  │  │  ├─ GridCanvas.tsx              # desenho, hit-test, pintura
│  │  │  ├─ Transport.tsx               # tocar/parar, repetir, status
│  │  │  ├─ ModeSwitch.tsx
│  │  │  ├─ SoundControls.tsx
│  │  │  └─ BrushPicker.tsx
│  │  ├─ UserForm.tsx
│  │  └─ ShareMenu.tsx                  # copiar link, exportar MIDI
│  ├─ lib/
│  │  ├─ music/
│  │  │  ├─ types.ts                    # Level, Cell, Grid, Config, Step, NoteEvent
│  │  │  ├─ scales.ts                   # intervalos das escalas
│  │  │  ├─ mapping.ts                  # regras por modo (seção 9)
│  │  │  ├─ sequence.ts                 # buildSequence(grid, config) → Step[]
│  │  │  └─ __tests__/
│  │  ├─ audio/
│  │  │  ├─ engine.ts                   # interface AudioEngine
│  │  │  ├─ toneEngine.ts               # implementação com Tone.js
│  │  │  ├─ instruments.ts              # timbres melódicos
│  │  │  └─ drums.ts                    # kit de bateria sintetizado
│  │  ├─ export/
│  │  │  ├─ midi.ts
│  │  │  └─ wav.ts                      # Fase 4
│  │  ├─ github/
│  │  │  ├─ client.ts                   # fetch GraphQL (server-only)
│  │  │  ├─ query.ts                    # string da query
│  │  │  ├─ schema.ts                   # zod da resposta
│  │  │  └─ toGrid.ts                   # resposta → Grid
│  │  ├─ config.ts                      # schema zod da query string + defaults
│  │  ├─ ratelimit.ts
│  │  └─ dates.ts                       # utilitários de data sem fuso
│  └─ styles/                           # se precisar além do globals.css
├─ e2e/                                 # Playwright
├─ public/
├─ .env.example
├─ .prettierrc
├─ eslint.config.mjs
├─ next.config.ts
├─ vitest.config.ts
├─ playwright.config.ts
└─ AGENTS.md                            # instruções para agentes de código (opcional)
```

---

## 7. Modelo de dados

```ts
// lib/music/types.ts
export type Level = 0 | 1 | 2 | 3 | 4;

/** Um dia do calendário. `date` é "YYYY-MM-DD", sem fuso. */
export interface Day {
  date: string;
  count: number;      // contribuições reais (0 se desconhecido)
  level: Level;       // intensidade 0–4, como no GitHub
  weekday: 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0 = domingo
}

/**
 * Grade de 53 semanas × 7 dias.
 * Índice da célula = coluna * 7 + linha. Linha 0 = domingo.
 * `null` marca dias que ainda não aconteceram (final da última coluna).
 */
export interface Grid {
  username: string;   // nome de usuário público do GitHub (ex.: "torvalds")
  name?: string;
  avatarUrl?: string;
  from: string;       // "YYYY-MM-DD"
  to: string;
  total: number;
  cols: number;       // 53 (ou 52/53 conforme o intervalo)
  cells: (Day | null)[];
}

export type Mode = "roll" | "day" | "drums";
export type ScaleId = "pentMaj" | "pentMin" | "major" | "minor" | "dorian" | "blues" | "whole";
export type TimbreId = "marimba" | "bell" | "synth" | "chip" | "soft";

export interface Config {
  mode: Mode;
  scale: ScaleId;
  root: number;       // 0–11 (Dó = 0)
  octave: 2 | 3 | 4;
  timbre: TimbreId;
  bpm: number;        // 60–200
  reverb: number;     // 0–100
  volume: number;     // 0–100
  loop: boolean;
}

export type DrumPiece = "cowbell" | "clap" | "crash" | "tom" | "hat" | "snare" | "kick";

export type NoteEvent =
  | { kind: "note"; midi: number; velocity: number; durationSteps: number }
  | { kind: "drum"; piece: DrumPiece; velocity: number };

/** Um passo de tempo da música. */
export interface Step {
  index: number;       // posição na sequência
  col: number;         // coluna da grade (para o cursor visual)
  cellIndexes: number[]; // células acesas neste passo
  events: NoteEvent[];
}

export interface Sequence {
  steps: Step[];
  stepBeats: number;   // duração de um passo em batidas (0.5 ou 0.25)
}
```

**Armadilha de datas.** Nunca converta `"YYYY-MM-DD"` com `new Date("2026-03-04")`, que é interpretado em UTC e pode cair no dia anterior em fusos negativos (o Brasil é UTC−3). Trate as datas como texto ou construa com `new Date(ano, mês − 1, dia)`. Centralize isso em `lib/dates.ts`.

---

## 8. Integração com o GitHub

### Fonte de dados

Use a **API GraphQL oficial**. Ela é estável e traz a contagem exata por dia. Evite raspar o HTML de `github.com/users/<username>/contributions` em produção, porque a marcação pode mudar sem aviso. Serve só como plano B temporário.

### Query

```graphql
query Calendar($username: String!, $from: DateTime, $to: DateTime) {
  rateLimit { cost remaining resetAt }
  user(login: $username) {
    login
    name
    avatarUrl
    contributionsCollection(from: $from, to: $to) {
      restrictedContributionsCount
      contributionCalendar {
        totalContributions
        weeks {
          firstDay
          contributionDays {
            date
            weekday
            contributionCount
            contributionLevel
          }
        }
      }
    }
  }
}
```

- `login` é o nome que a **API do GitHub** dá ao nome de usuário (o argumento `user(login: ...)` e o campo `login` da resposta). No nosso código o conceito se chama `username`; o mapeador `toGrid` converte `user.login` em `Grid.username`.
- Sem `from` e `to`, a API devolve o último ano, que é o que o MVP usa.
- Com `from` e `to` (Fase 4, escolha de ano), o intervalo máximo é de um ano.
- `contributionLevel` vem como texto e deve ser convertido assim:

| `contributionLevel` | `Level` |
| --- | --- |
| `NONE` | 0 |
| `FIRST_QUARTILE` | 1 |
| `SECOND_QUARTILE` | 2 |
| `THIRD_QUARTILE` | 3 |
| `FOURTH_QUARTILE` | 4 |

### Requisição

```ts
// lib/github/client.ts
import "server-only";

export async function githubGraphQL<T>(query: string, variables: object): Promise<T> {
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      "Content-Type": "application/json",
      "User-Agent": "commitune",
    },
    body: JSON.stringify({ query, variables }),
  });
  if (!res.ok) throw new GithubHttpError(res.status);
  const json = await res.json();
  if (json.errors?.length) throw new GithubGraphQLError(json.errors);
  return json.data as T;
}
```

Valide a resposta com zod antes de converter para `Grid`. Se o formato mudar, o erro aparece na validação, não como um `undefined` perdido no player.

### Token

- Para dados **públicos**, um token clássico **sem nenhum escopo** basta no MVP. Confirme com um usuário real antes de seguir. Tokens de granularidade fina podem ter restrições para consultar outros usuários; teste antes de adotá-los.
- Quando o projeto crescer, migre para um **GitHub App** (limite por instalação e rotação de credencial mais limpa).
- O token fica só em variável de ambiente do servidor.

### Limites da API

| Limite | Valor (documentação do GitHub) |
| --- | --- |
| Limite primário, token pessoal | 5.000 pontos por hora por usuário do token |
| Limite de nós por chamada | 500.000 |
| Concorrência (secundário) | até 100 requisições simultâneas |
| Pontos por minuto no endpoint GraphQL (secundário) | até 2.000 |

A consulta do calendário é barata (normalmente 1 ponto; confira em `rateLimit.cost`). Com cache de algumas horas por usuário, milhares de usuários distintos por hora cabem no limite de um token. Acima disso, use mais credenciais ou um GitHub App.

### Cache

- Envolva `fetchGrid` com `"use cache"`, `cacheLife("hours")` e `cacheTag(`gh:${username}`)`.
- Em caso de erro do GitHub, sirva o último valor em cache (obsoleto) quando existir, em vez de mostrar erro.
- Normalize o nome de usuário para minúsculas antes de formar a chave de cache, para não consultar duas vezes o mesmo usuário.

### Casos especiais

| Situação | Comportamento |
| --- | --- |
| Usuário não existe (`user` nulo) | `notFound()` → página amigável com campo para tentar outro nome |
| Perfil sem contribuições no ano | Grade vazia tocável (silêncio) com mensagem explicando |
| Contribuições privadas | Só entram se a pessoa ativou "incluir contribuições privadas" no perfil; mostrar aviso discreto |
| Limite de uso do GitHub ou da aplicação | Página de erro com tempo estimado de retorno |
| Organização em vez de usuário | A consulta `user` não retorna; tratar como "não encontrado" |

### Validação do nome de usuário

Nomes de usuário do GitHub têm 1 a 39 caracteres, só letras, números e hífens, sem hífen no começo ou no fim.

```ts
export const usernameSchema = z
  .string()
  .trim()
  .min(1)
  .max(39)
  .regex(/^[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?$/);
```

---

## 9. Motor musical (`lib/music`)

Esta seção é a especificação de comportamento, extraída do protótipo.

### Geometria da grade

- 53 colunas (semanas) por 7 linhas (dias). Índice = `coluna * 7 + linha`. Linha 0 = domingo, linha 6 = sábado.
- Níveis de intensidade de 0 a 4. Células futuras são `null`.

### Escalas (intervalos em semitons)

| ID | Nome | Intervalos |
| --- | --- | --- |
| `pentMaj` | Pentatônica maior (padrão) | 0, 2, 4, 7, 9 |
| `pentMin` | Pentatônica menor | 0, 3, 5, 7, 10 |
| `major` | Maior | 0, 2, 4, 5, 7, 9, 11 |
| `minor` | Menor natural | 0, 2, 3, 5, 7, 8, 10 |
| `dorian` | Dórica | 0, 2, 3, 5, 7, 9, 10 |
| `blues` | Blues | 0, 3, 5, 6, 7, 10 |
| `whole` | Tons inteiros | 0, 2, 4, 6, 8, 10 |

### Altura da nota

Dado um **grau** `d` (0, 1, 2, ...), o número MIDI é:

```
midi = 12 * (octave + 1) + root + 12 * floor(d / n) + intervals[d mod n]
```

em que `n` é o número de notas da escala. Com `octave = 3` e `root = 0` (Dó), o grau 0 é Dó3 (MIDI 48). Frequência: `440 * 2^((midi − 69) / 12)`.

### Velocidade (força) por nível

| Nível | 0 | 1 | 2 | 3 | 4 |
| --- | --- | --- | --- | --- | --- |
| Velocity | 0 (silêncio) | 0,30 | 0,50 | 0,75 | 1,00 |

### Modos de leitura

| | Piano roll (`roll`) | Dia a dia (`day`) | Bateria (`drums`) |
| --- | --- | --- | --- |
| Passo | 1 coluna | 1 dia (célula) | 1 coluna |
| Duração do passo | 1/2 batida | 1/4 de batida | 1/4 de batida |
| Ordem | colunas, da esquerda para a direita | cronológica (coluna a coluna, de domingo a sábado) | colunas |
| Soam juntos | as 7 linhas da coluna (acorde) | uma célula | as 7 linhas da coluna |
| Altura | grau = `6 − linha` (domingo é o mais agudo) | grau = `(nível − 1) * 2 + (linha mod 2)` | não se aplica |
| Duração da nota | `passo * (0,6 + 0,5 * nível)` | `passo * 1,7` | não se aplica |
| Volume | `velocity * 0,9 / √(notas simultâneas)` | `velocity * 0,8` | `velocity * 0,9` |
| Dia sem commit | silêncio | pausa (o tempo passa) | silêncio |

Observação sobre o modo dia a dia: como hoje só há 5 níveis, a altura varia pouco. Na Fase 5, usar a **contagem real** (`Day.count`) classificada por percentil dentro do ano dá muito mais variedade melódica.

### Instrumentos da bateria

| Linha | Dia | Peça (`DrumPiece`) | Síntese sugerida |
| --- | --- | --- | --- |
| 0 | domingo | `cowbell` (sino) | duas ondas quadradas (560 e 845 Hz) com filtro passa-banda |
| 1 | segunda | `clap` (palma) | ruído em passa-banda com três ataques curtos |
| 2 | terça | `crash` (prato) | ruído com passa-alta em 6 kHz, decaimento longo |
| 3 | quarta | `tom` | seno com queda de 200 Hz para 105 Hz |
| 4 | quinta | `hat` (chimbal fechado) | ruído com passa-alta em 7,5 kHz, decaimento curto |
| 5 | sexta | `snare` (caixa) | ruído com passa-alta + tom triangular de 190 Hz |
| 6 | sábado | `kick` (bumbo) | seno com queda de 140 Hz para 42 Hz |

Com Tone.js: `MembraneSynth` (bumbo, tom), `NoiseSynth` (caixa, chimbal, palma), `MetalSynth` (sino, prato).

### Timbres melódicos

| ID | Nome | Caráter |
| --- | --- | --- |
| `marimba` | Marimba | seno com sobretom em 4× e decaimento rápido |
| `bell` | Sino | síntese FM (modulador em 3,5×), decaimento longo |
| `synth` | Sintetizador | dois dentes de serra desafinados + filtro passa-baixa com envelope |
| `chip` | Chiptune | onda quadrada, ataque instantâneo |
| `soft` | Suave | triangular + seno uma oitava abaixo |

### Função principal

```ts
// lib/music/sequence.ts
export function buildSequence(grid: Grid, config: Config): Sequence;
```

- Entrada: grade e configuração. Saída: `Sequence` com a lista de `Step`.
- **Pura e determinística.** Mesmo input, mesma saída. É a base dos testes, do MIDI e do render offline.
- Não conhece volume, reverb nem timbre: esses são da engine. `config.bpm` não entra aqui (só `stepBeats`).

---

## 10. Engine de áudio (`lib/audio`)

### Decisão: Tone.js

Use **Tone.js** para o agendador (`Transport`), os sintetizadores e o reverb. Motivos: relógio de áudio preciso, kit de sintetizadores pronto e render offline. O custo é o tamanho do pacote, então **carregue com `import()` dinâmico no primeiro clique em Tocar**, nunca no carregamento da página. O Tone usa por padrão um relógio baseado em Worker, o que ajuda quando a aba fica em segundo plano; valide isso na prática em Chrome, Firefox e Safari.

### Interface

```ts
// lib/audio/engine.ts
export interface AudioEngine {
  init(): Promise<void>;                       // chamar dentro de um clique
  play(seq: Sequence, cfg: AudioConfig, onStep: (s: Step) => void): void;
  update(cfg: Partial<AudioConfig>): void;     // trocar timbre, bpm, volume ao vivo
  setSequence(seq: Sequence): void;            // trocar modo ou dados sem parar
  stop(): void;
  renderOffline(seq: Sequence, cfg: AudioConfig): Promise<AudioBuffer>; // Fase 4
  dispose(): void;
}
```

### Comportamentos obrigatórios

- **Só inicia após gesto da pessoa.** Navegadores bloqueiam áudio antes disso. Chame `Tone.start()` dentro do clique de Tocar.
- **Mudanças ao vivo.** Timbre, andamento, escala, tom e modo mudam durante a reprodução. O agendador lê a configuração no momento de agendar cada passo (olhar à frente de cerca de 150 ms).
- **Parar sem estalo.** Rampa curta de volume para zero ao parar; restaurar depois.
- **Sincronia visual.** O cursor na grade usa o relógio do áudio (`Transport`/`context.currentTime`), não `setTimeout`. Desenhe com `requestAnimationFrame` consumindo uma fila de passos com horário.
- **Sem vazamento.** Libere sintetizadores e nós ao trocar de timbre e ao desmontar o componente.
- **Polifonia controlada.** Limite de vozes simultâneas para não saturar (7 notas no piano roll).
- **Compressor no master** para evitar distorção quando muitas células acendem juntas.

### Pontos de atenção por plataforma

- **iOS Safari:** o interruptor de silêncio do aparelho pode mudar o comportamento do Web Audio. Teste em dispositivo real e documente a orientação ao usuário se necessário.
- **Abas em segundo plano:** timers do navegador são desacelerados. Valide que a música continua sem falhas por pelo menos 60 segundos com a aba oculta.

---

## 11. Canvas da grade (`GridCanvas`)

- **Desenho:** `<canvas>` com `devicePixelRatio` para ficar nítido. Redesenhar apenas quando mudam dados, tema, modo, tamanho ou a posição da reprodução.
- **Tamanho:** passo da grade entre 12 e 18 px, calculado pela largura disponível. No celular, o contêiner rola na horizontal e o cursor acompanha a posição tocada.
- **Rótulos:** meses no topo (um rótulo por mudança de mês, com pelo menos 3 colunas de distância). À esquerda, o rótulo das linhas muda com o modo: nome da nota (piano roll), dia da semana (dia a dia) ou instrumento (bateria).
- **Cursor:** faixa translúcida na coluna atual e anel nas células que estão soando.
- **Pintura (modo brincar):** clique ou arraste com o mouse; toque simples no celular (arrastar rola a tela). Clicar numa célula com o mesmo nível do pincel apaga. Cada pincelada toca uma prévia.
- **Cores:** ler os tokens do tema via `getComputedStyle` e redesenhar ao mudar o tema (`prefers-color-scheme` e `data-theme`).
- **Acessibilidade:** `role="img"` com `aria-label` resumindo ("Grade de contribuições de maria, 214 dias ativos") e uma tabela oculta visualmente (`sr-only`) com o resumo por mês.

---

## 12. Rotas e contratos

| Rota | Tipo | Função |
| --- | --- | --- |
| `/` | Página | Landing: campo de usuário, exemplo tocando, explicação curta |
| `/u/[username]` | Página (servidor + cliente) | Player do usuário |
| `/u/[username]/opengraph-image` | Imagem | Pré-visualização para redes sociais |
| `/api/contributions/[username]` | Route Handler `GET` | JSON da grade (troca de ano na Fase 4) |
| `/sobre` | Página | Privacidade, créditos, aviso de marca |

### Parâmetros da URL

| Param | Valores | Padrão |
| --- | --- | --- |
| `m` (modo) | `roll`, `day`, `drums` | `roll` |
| `s` (escala) | ids da seção 9 | `pentMaj` |
| `k` (tom) | 0–11 | `0` |
| `o` (registro) | 2, 3, 4 | `3` |
| `t` (timbre) | `marimba`, `bell`, `synth`, `chip`, `soft` | `marimba` |
| `b` (andamento) | 60–200 | `120` |
| `r` (reverb) | 0–100 | `25` |
| `y` (ano, Fase 4) | ano com 4 dígitos | último ano |

Valide tudo com zod e use valores padrão para qualquer parâmetro inválido (nunca erro 400 numa página). Trate `username` sempre pelo `usernameSchema`.

### Contrato do Route Handler

```
GET /api/contributions/{username}?y=2025
200 → Grid (JSON)
404 → { "error": "not_found" }
429 → { "error": "rate_limited", "retryAfter": 60 }
502 → { "error": "upstream_unavailable" }
Cabeçalho: Cache-Control: public, s-maxage=3600, stale-while-revalidate=86400
```

### Imagem OG

- `opengraph-image.tsx` usa `ImageResponse` de `next/og`.
- Desenha a grade (células como pequenos quadrados), o nome do usuário e o título do projeto, no tema escuro por legibilidade em qualquer rede.
- Reutiliza `fetchGrid` (mesmo cache). Tamanho 1200×630.
- Metadata da página (`generateMetadata`) define título e descrição com o nome de usuário.

---

## 13. Interface e experiência

### Telas

**Landing (`/`).** Título, frase de apoio, campo de usuário com botão "Ouvir meu ano", e um exemplo simulado tocando ao primeiro clique. Link discreto para `/sobre`.

**Player (`/u/[username]`).**

1. Cabeçalho com avatar, nome e total de contribuições do ano.
2. Grade (canvas) com cursor.
3. Barra de transporte: Tocar/Parar, Repetir, status ("Semana 12 de 53 · 17 mar 2026 · 4 de 7 dias acesos"), pincel.
4. Modo de leitura (controle segmentado) com uma frase explicando cada modo.
5. Controles de som: escala, tom, registro, timbre, andamento, reverb, volume. No modo bateria, os que não se aplicam ficam desabilitados e esmaecidos.
6. Menu Compartilhar: copiar link, baixar MIDI.

### Componentes shadcn/ui

`Button`, `Select`, `Slider`, `ToggleGroup` (modo e pincel), `Switch` (repetir), `Tooltip`, `Dialog` (ajuda e exportação), `Sonner` (avisos como "Link copiado"), `Card`, `Badge`.

### Design

- Tokens de cor definidos em CSS (`:root`, `prefers-color-scheme: dark` e `[data-theme="dark"]`), nunca cores literais nos componentes.
- Intensidades da grade em tons de verde com bom contraste nos dois temas; destaque do cursor em cor de contraste (laranja no claro, âmbar no escuro).
- Tipografia: Space Grotesk nos títulos, Inter no texto, JetBrains Mono em rótulos e dados.
- Respeitar `prefers-reduced-motion`.

### Acessibilidade

- Toda função usável por teclado; foco visível; Espaço alterna tocar/parar quando o foco está no corpo da página.
- Controles com `<label>` e `aria-*` corretos.
- Contraste mínimo AA.
- Áudio nunca toca sozinho.

### Textos de interface (pt-BR)

Escreva do ponto de vista de quem usa: "Ouvir meu ano", "Zerar grade", "Copiar link", "Baixar MIDI". Mensagens de erro dizem o que houve e o que fazer ("Não encontramos esse usuário. Confira a grafia e tente de novo.").

---

## 14. Qualidade e testes

### Pirâmide

| Nível | Ferramenta | O que cobre |
| --- | --- | --- |
| Unidade | Vitest | `lib/music` (mapeamento, escalas, altura, durações), `toGrid`, `usernameSchema`, `config`, datas |
| Componente | Vitest + Testing Library | Controles, `GridCanvas` (hit-test), `UserForm` |
| Ponta a ponta | Playwright | Fluxo completo com a API do GitHub simulada |
| Manual | Aparelhos reais | iOS Safari, Android Chrome, desktop (Chrome, Firefox, Safari) |

### Testes de unidade essenciais

- `buildSequence` com uma grade pequena e fixa para cada modo, comparando com a saída esperada (testes de "golden").
- Fórmula de altura: Dó3 = MIDI 48; grau 5 na pentatônica = uma oitava acima do grau 0.
- Normalização de volume: 7 notas simultâneas não passam do teto.
- Dia sem commit gera passo sem eventos, mas ocupa tempo no modo dia a dia.
- `toGrid`: conversão de `contributionLevel`, preenchimento de `null` nas células futuras, domingo como linha 0.
- Datas: `"2026-03-04"` nunca "volta um dia".

### Ponta a ponta (Playwright)

- Landing → digitar usuário → player carrega com a grade.
- Clicar em Tocar → botão vira "Parar" e o cursor avança (o áudio em si é simulado).
- Trocar modo muda os rótulos da esquerda e a URL.
- Usuário inexistente mostra a página amigável.
- Link com parâmetros inválidos abre com os valores padrão.

### CI (GitHub Actions)

Em cada PR: instalar com pnpm (cache), `lint`, `format:check`, `typecheck`, `test`, `build` e `e2e`. Bloquear o merge se algo falhar.

---

## 15. Segurança, privacidade e conformidade

- **Token só no servidor**, com `import "server-only"` no módulo que o usa. Rotacione se vazar.
- **Limite de uso** por IP nas rotas que consultam o GitHub (por exemplo, 30 por minuto) com Upstash Ratelimit ou WAF da Vercel. Sem isso, qualquer pessoa pode esgotar seu limite horário.
- **Validação de entrada** com zod em nome de usuário e parâmetros. Nunca interpolar entrada direto em consultas.
- **Cabeçalhos de segurança** (`Content-Security-Policy`, `X-Content-Type-Options`, `Referrer-Policy`) em `next.config.ts`.
- **Atualizações:** o Next.js publica releases de segurança mensais e, às vezes, extraordinárias. Configure Renovate ou Dependabot, trate PRs do Next como prioridade e acompanhe o blog oficial.
- **Privacidade:** só dados públicos; nada gravado em banco; cache expira em horas. Publique isso em `/sobre`. Se usar analytics, prefira o que não identifica pessoas e declare.
- **Marca:** o projeto não é afiliado ao GitHub. Não use o logotipo nem sugira endosso. Cite a fonte dos dados em `/sobre`.
- **Termos do GitHub:** use a API oficial, respeite os limites e não armazene os dados além do cache.

---

## 16. Deploy e operação

### Vercel

1. Importar o repositório e definir as variáveis de ambiente do `.env.example` nos ambientes Preview e Production.
2. Domínio próprio (opcional) e `NEXT_PUBLIC_SITE_URL` apontando para ele.
3. Preview automático por PR; produção a partir da `main`.

### Plano Hobby (gratuito): limites relevantes

| Recurso | Incluído por mês |
| --- | --- |
| Invocações de função | 1.000.000 |
| Transferência rápida de dados | 100 GB |
| Requisições na CDN | 1.000.000 |
| CPU ativa | 4 horas |
| Duração máxima de função | 300 s |
| Deploys por dia | 100 |

Ao ultrapassar um limite no Hobby, o recurso fica bloqueado por até 30 dias. O plano Hobby é voltado a **uso pessoal e não comercial**; confira os termos atuais da Vercel antes de colocar anúncios, patrocínio ou cobrança. Se o projeto crescer ou ficar comercial, vá para o plano Pro.

### Alternativa

Cloudflare (via adaptador do Next) é possível, mas a Vercel é o caminho de menor atrito para o Next.js.

### Observabilidade

- Vercel Analytics e Speed Insights para uso e desempenho real.
- Sentry (opcional) para erros do cliente e do servidor.
- Registrar no servidor, sem dados pessoais: nome de usuário consultado (em minúsculas), `rateLimit.remaining` do GitHub, tempo de resposta, falhas por tipo.
- Alerta quando `remaining` cair abaixo de 10% do limite.

### Metas de desempenho

| Métrica | Meta |
| --- | --- |
| LCP da página do player | menor que 2,5 s em 4G |
| JavaScript inicial (antes do Tone.js) | menor que 150 KB gzip |
| Tone.js | carregado só no primeiro Tocar |
| Interatividade | INP menor que 200 ms |
| Reprodução | sem falhas audíveis por pelo menos 3 minutos contínuos |

---

## 17. Convenções de trabalho

- **Branches:** `main` protegida; trabalho em `feat/…`, `fix/…`, `chore/…`; merge por PR com revisão.
- **Commits:** Conventional Commits (`feat:`, `fix:`, `docs:`, `chore:`, `test:`).
- **Código:** TypeScript `strict`, sem `any` implícito; funções do núcleo musical sem efeitos colaterais; comentários explicam o porquê, não o quê.
- **Nomes:** arquivos de componente em `PascalCase.tsx`; módulos em `camelCase.ts`; pastas em minúsculas.
- **Definition of Done:** código revisado, testes novos ou atualizados, `lint`, `typecheck`, `test` e `build` verdes, acessibilidade verificada para telas novas, documentação atualizada.

---

## 18. Checklist de execução

Este é o plano de trabalho na ordem em que deve ser executado, **do repositório vazio até a versão 1.0**. Cada bloco `C##` é **um commit**. Marque as tarefas, rode a verificação e só então faça o commit com a mensagem sugerida.

### Como usar

1. **Um commit, um propósito.** Se as tarefas de um bloco não cabem na mensagem sugerida, divida em dois commits.
2. **Dependências entram com quem as usa.** Cada `pnpm add` acontece no commit que passa a usar o pacote, e o `pnpm-lock.yaml` vai junto.
3. **A `main` sempre fica verde.** Antes de cada commit, rode `pnpm lint && pnpm typecheck && pnpm test`. Depois do C17, o CI faz essa checagem e também roda o `build`.
4. **Branches e PRs.** A Fase 0 pode ir direto na `main` até o C19, quando a proteção da branch é ativada. Depois disso, use uma branch por fase (`feat/phase-1-core`, `feat/phase-2-player`, `feat/phase-3-share`, `feat/phase-4-expand`, `feat/phase-5-extras`) e um PR por fase. Faça o merge preservando os commits (merge commit ou rebase), sem *squash*, para manter o histórico pequeno e legível.
5. **Mensagens de commit** seguem o [Conventional Commits](https://www.conventionalcommits.org/), em inglês, no imperativo, em minúsculas, com até 72 caracteres e sem ponto final: `<tipo>(<escopo opcional>): <descrição>`.
6. **Blocos "(sem commit)"** são ações em painéis externos (GitHub, Vercel, Upstash) ou testes manuais, que não alteram arquivos. Eles aparecem na ordem certa para não bloquear o commit seguinte.
7. **Se um teste manual achar um defeito**, corrija em um commit à parte com `fix(escopo): ...`.

| Tipo | Quando usar |
| --- | --- |
| `feat` | Funcionalidade nova para quem usa o site |
| `fix` | Correção de defeito |
| `docs` | Só documentação |
| `style` | Formatação, sem mudar comportamento |
| `refactor` | Reorganização sem mudar comportamento |
| `perf` | Melhoria de desempenho |
| `test` | Testes novos ou ajustados |
| `build` | Sistema de build e dependências |
| `ci` | Arquivos de integração contínua |
| `chore` | Manutenção e configuração que não cabe nos outros |

**Escopos usados:** `music`, `github`, `audio`, `player`, `export`, `ui`, `a11y`, `i18n`, `api`, `deps`, `release`.

Para mudança que quebra compatibilidade, adicione `!` depois do tipo (`feat(api)!: ...`) e um rodapé `BREAKING CHANGE: ...`.

---

### Fase 0: Fundação (C01 a C21)

Objetivo: repositório, qualidade automatizada, tema e deploy funcionando antes de qualquer funcionalidade.

#### C01 · Criar o projeto e o repositório

- [x] Rodar o `create-next-app` com as opções da seção 4 e entrar na pasta
- [x] Renomear a branch para `main` (`git branch -M main`)
- [x] Reescrever o commit inicial gerado pelo `create-next-app` (`git commit --amend`) com a mensagem abaixo
- [ ] Criar o repositório no GitHub e publicar: `gh repo create commitune --public --source=. --remote=origin --push`

```text
chore: bootstrap Next.js app with create-next-app
```

**Verificar:** `pnpm dev` abre a página padrão em `localhost:3000` e o repositório aparece no GitHub.

#### C02 · Documentação inicial

- [ ] Copiar este documento para `docs/spec.md`
- [ ] Reescrever o `README.md` com: descrição em duas linhas, link para `docs/spec.md`, comandos `pnpm dev`, `pnpm build`, `pnpm test`

```text
docs: add project specification and README
```

**Verificar:** o README renderiza no GitHub e o link para a especificação funciona.

#### C03 · Fixar versões de Node e pnpm

- [ ] Criar `.nvmrc` com a versão LTS atual do Node
- [ ] Adicionar `engines.node` e `packageManager` (pnpm) no `package.json`
- [ ] Criar `.editorconfig` (UTF-8, LF, 2 espaços)

```text
chore: pin Node and pnpm versions
```

**Verificar:** `node -v` e `pnpm -v` batem com os arquivos; `corepack enable` resolve o pnpm correto.

#### C04 · TypeScript mais estrito

- [ ] Confirmar `"strict": true` no `tsconfig.json`
- [ ] Adicionar `noUncheckedIndexedAccess`, `noImplicitOverride` e `forceConsistentCasingInFileNames`
- [ ] Adicionar o script `"typecheck": "tsc --noEmit"` e corrigir os erros que aparecerem

```text
chore: enable stricter TypeScript options
```

**Verificar:** `pnpm typecheck` passa sem erros.

#### C05 · Prettier

- [ ] Instalar `prettier` e `prettier-plugin-tailwindcss`
- [ ] Criar `.prettierrc` (conteúdo na seção 4) e `.prettierignore` (`.next`, `node_modules`, `pnpm-lock.yaml`)
- [ ] Adicionar os scripts `format` e `format:check`

```text
chore: add Prettier with Tailwind class sorting
```

**Verificar:** `pnpm format:check` roda (pode apontar arquivos ainda não formatados).

#### C06 · Formatar o código existente

- [ ] Rodar `pnpm format` e commitar **somente** as mudanças de formatação

```text
style: format codebase with Prettier
```

**Verificar:** `pnpm format:check` passa.

#### C07 · ESLint

- [ ] Ajustar o `eslint.config.mjs` (flat config) e definir `"lint": "eslint ."`
- [ ] Remover qualquer uso de `next lint`
- [ ] Adicionar regra `no-restricted-imports` impedindo `src/lib/music/**` de importar `react`, `next` e `next/*`
- [ ] Corrigir os avisos existentes

```text
chore: configure ESLint flat config and lint script
```

**Verificar:** `pnpm lint` passa.

#### C08 · Hooks de pré-commit

- [ ] Instalar `husky` e `lint-staged` e rodar `pnpm exec husky init`
- [ ] Configurar o `lint-staged` (seção 4)
- [ ] Criar `.husky/pre-commit` com `pnpm lint-staged && pnpm typecheck`

```text
chore: add Husky and lint-staged pre-commit hooks
```

**Verificar:** um commit com arquivo mal formatado é corrigido automaticamente; um commit com erro de tipo é bloqueado.

#### C09 · Validar mensagens de commit

- [ ] Instalar `@commitlint/cli` e `@commitlint/config-conventional`
- [ ] Criar `commitlint.config.mjs` estendendo `@commitlint/config-conventional`
- [ ] Criar `.husky/commit-msg` com `pnpm exec commitlint --edit "$1"`

```text
chore: enforce Conventional Commits with commitlint
```

**Verificar:** `git commit -m "qualquer coisa"` é recusado; `git commit -m "chore: test"` é aceito.

#### C10 · Vitest

- [ ] Instalar `vitest`, `@vitejs/plugin-react`, `jsdom`, `@testing-library/react`, `@testing-library/jest-dom`
- [ ] Criar `vitest.config.ts` com alias `@` apontando para `src` e ambiente `jsdom`
- [ ] Criar `src/lib/__tests__/smoke.test.ts` com um teste trivial
- [ ] Adicionar os scripts `test` e `test:watch`

```text
test: set up Vitest and Testing Library
```

**Verificar:** `pnpm test` passa com um teste.

#### C11 · Playwright

- [ ] Instalar `@playwright/test` e os navegadores (`pnpm exec playwright install --with-deps chromium`)
- [ ] Criar `playwright.config.ts` iniciando o servidor com `pnpm dev` (local) e `pnpm start` (CI)
- [ ] Criar `e2e/smoke.spec.ts` verificando que a home responde e tem um `<h1>`
- [ ] Adicionar `playwright-report/` e `test-results/` ao `.gitignore`
- [ ] Adicionar o script `e2e`

```text
test: set up Playwright with a smoke test
```

**Verificar:** `pnpm e2e` passa.

#### C12 · shadcn/ui

- [ ] Rodar `pnpm dlx shadcn@latest init` e aceitar Tailwind v4
- [ ] Conferir que foram criados `components.json`, `src/lib/utils.ts` e as variáveis no `globals.css`
- [ ] Conferir que o `tw-animate-css` entrou no `globals.css`

```text
feat(ui): initialize shadcn/ui with Tailwind v4
```

**Verificar:** `pnpm build` passa.

#### C13 · Componentes base

- [ ] Rodar `pnpm dlx shadcn@latest add button select slider toggle-group tabs switch tooltip dialog textarea sonner card badge`
- [ ] Não editar à mão os arquivos de `components/ui` neste commit

```text
feat(ui): add base shadcn components
```

**Verificar:** `pnpm build` e `pnpm typecheck` passam.

#### C14 · Fontes e tema claro/escuro

- [ ] Carregar Space Grotesk, Inter e JetBrains Mono com `next/font` no `layout.tsx`
- [ ] Definir tokens de cor no `globals.css`: fundo, superfície, texto, texto secundário, borda, destaque e a escala verde de 5 níveis da grade (`--l0` a `--l4`)
- [ ] Definir os tokens no `:root`, redefinir no `prefers-color-scheme: dark` e em `[data-theme="dark"]`
- [ ] Instalar `next-themes` e envolver o app em um `ThemeProvider`
- [ ] Garantir que o `body` use o token de fundo

```text
feat(ui): add fonts and light/dark theme tokens
```

**Verificar:** a página padrão muda de aparência ao trocar o tema do sistema; sem texto ilegível em nenhum dos dois.

#### C15 · Variáveis de ambiente

- [ ] Criar `.env.example` (seção 4) e confirmar que `.env*.local` está no `.gitignore`
- [ ] Instalar `zod` e `server-only`
- [ ] Criar `src/lib/env.ts` que valida as variáveis com zod e importa `server-only`

```text
chore: add environment template and validated env loader
```

**Verificar:** iniciar o app sem `GITHUB_TOKEN` gera um erro claro apenas onde o token é usado.

#### C16 · AGENTS.md

- [ ] Criar `AGENTS.md` com: comandos (`dev`, `lint`, `test`, `e2e`), regras de dependência entre módulos (seção 5), convenções (seção 17) e a regra "nunca chamar o GitHub a partir do cliente"

```text
docs: add AGENTS.md for coding agents
```

**Verificar:** o arquivo está na raiz e os comandos citados funcionam.

#### C17 · Integração contínua

- [ ] Criar `.github/workflows/ci.yml` (em PR e push na `main`): checkout, pnpm, Node da `.nvmrc`, cache do pnpm, `pnpm install --frozen-lockfile`, `lint`, `format:check`, `typecheck`, `test`, `build`

```text
ci: add lint, typecheck, test and build workflow
```

**Verificar:** o workflow roda e fica verde no GitHub Actions.

#### C18 · E2E no CI

- [ ] Adicionar ao workflow um job de e2e: instalar o Chromium, rodar `pnpm e2e` contra `pnpm start`
- [ ] Enviar o relatório do Playwright como artefato quando falhar

```text
ci: run Playwright smoke test in CI
```

**Verificar:** o job de e2e fica verde.

#### C19 · Proteger a `main` (sem commit)

- [ ] No GitHub: exigir PR para entrar na `main`, exigir os checks do CI e bloquear force push
- [ ] A partir daqui, todo trabalho vai por branch e PR

#### C20 · Primeiro deploy (sem commit)

- [ ] Importar o repositório na Vercel
- [ ] Cadastrar as variáveis do `.env.example` (ainda sem valores reais) em Preview e Production
- [ ] Confirmar o deploy automático da `main` e os previews por PR

**Verificar:** a URL de produção mostra a página padrão.

#### C21 · Atualização automática de dependências

- [ ] Criar `renovate.json` (ou `.github/dependabot.yml`): PRs semanais agrupando atualizações menores; `next`, `react` e `react-dom` em PR separado e sem merge automático; alertas de segurança fora do cronograma

```text
chore(deps): add Renovate configuration
```

**Verificar:** o Renovate (ou Dependabot) abre um PR de configuração ou de atualização.

---

### Fase 1: Núcleo (C22 a C36)

Branch: `feat/phase-1-core`. Objetivo: regras musicais testadas e dados do GitHub chegando ao servidor, sem interface ainda.

#### C22 · Tipos do domínio

- [ ] Criar `src/lib/music/types.ts` com `Level`, `Day`, `Grid`, `Mode`, `ScaleId`, `TimbreId`, `Config`, `DrumPiece`, `NoteEvent`, `Step` e `Sequence` (seção 7)

```text
feat(music): add domain types
```

**Verificar:** `pnpm typecheck` passa.

#### C23 · Datas sem fuso

- [ ] Criar `src/lib/dates.ts` com funções para somar dias, formatar e comparar datas `"YYYY-MM-DD"` sem passar por UTC
- [ ] Testes: `"2026-03-04"` nunca "volta um dia"; virada de mês e de ano; ano bissexto

```text
feat(music): add timezone-safe date utilities
```

**Verificar:** os testes passam com `TZ=America/Sao_Paulo` e com `TZ=UTC`.

#### C24 · Escalas e altura das notas

- [ ] Criar `scales.ts` com as sete escalas (seção 9)
- [ ] Implementar `degreeToMidi(degree, config)` e `midiToFrequency(midi)`
- [ ] Testes: grau 0 em Dó, registro 3 = MIDI 48; grau 5 na pentatônica = uma oitava acima do grau 0; Lá4 = 440 Hz

```text
feat(music): add scales and pitch calculation
```

**Verificar:** os testes passam.

#### C25 · Sequência do piano roll

- [ ] Criar `mapping.ts` e `sequence.ts` com `buildSequence` para o modo `roll`
- [ ] Aplicar a tabela de velocity, duração `passo * (0,6 + 0,5 * nível)` e normalização `0,9 / √n`
- [ ] Testes: coluna vazia gera passo sem eventos; 7 células acesas respeitam o teto de volume; domingo é o grau mais agudo

```text
feat(music): add piano roll sequencing
```

**Verificar:** os testes passam.

#### C26 · Sequência dia a dia

- [ ] Adicionar o modo `day` ao `buildSequence`: ordem cronológica, grau `(nível − 1) * 2 + (linha mod 2)`, duração `passo * 1,7`
- [ ] Testes: dia sem commit gera passo vazio que ocupa tempo; células `null` ficam de fora

```text
feat(music): add day-by-day sequencing
```

**Verificar:** os testes passam.

#### C27 · Sequência da bateria

- [ ] Adicionar o modo `drums` ao `buildSequence` com o mapeamento linha → peça (seção 9)
- [ ] Testes: sábado gera `kick`, domingo gera `cowbell`; velocity por nível

```text
feat(music): add drum sequencing
```

**Verificar:** os testes passam.

#### C28 · Testes de referência dos três modos

- [ ] Criar uma grade pequena e fixa em `__fixtures__` e salvar a saída esperada de cada modo (snapshots)
- [ ] Teste de propriedade: nenhum evento com `NaN`, `velocity` entre 0 e 1, `steps.length` coerente com o modo

```text
test(music): add golden snapshots for the three modes
```

**Verificar:** `pnpm test` passa; alterar uma regra de mapeamento quebra um snapshot.

#### C29 · Configuração na URL

- [ ] Criar `src/lib/config.ts` com o schema zod dos parâmetros (seção 12), com valores padrão e `.catch(default)` para valores inválidos
- [ ] Testes: parâmetro ausente, fora da faixa e de tipo errado voltam ao padrão

```text
feat: add URL config schema with defaults
```

**Verificar:** os testes passam.

#### C30 · Validação do nome de usuário

- [ ] Criar `src/lib/github/username.ts` com `usernameSchema` (seção 8) e normalização para minúsculas
- [ ] Testes: aceita `torvalds` e `a-b`; recusa vazio, `-x`, `x-`, espaço, caracteres especiais e 40 caracteres

```text
feat(github): add username validation
```

**Verificar:** os testes passam.

#### C31 · Consulta, schema e conversão para grade

- [ ] Criar `query.ts` (seção 8), `schema.ts` (zod da resposta) e `toGrid.ts`
- [ ] Guardar uma resposta real (anonimizada se quiser) em `__fixtures__/contributions.json`
- [ ] Testes: conversão de `contributionLevel`; células futuras viram `null`; domingo é a linha 0; `user.login` vira `Grid.username`; resposta com formato inesperado falha na validação

```text
feat(github): add contributions query, schema and grid mapper
```

**Verificar:** os testes passam.

#### C32 · Token do GitHub (sem commit)

- [ ] Criar um token clássico **sem nenhum escopo** em GitHub → Settings → Developer settings
- [ ] Colocar em `.env.local` (`GITHUB_TOKEN`) e na Vercel (Preview e Production)
- [ ] Testar a consulta com `curl` para um usuário público que não seja você, e conferir `rateLimit.cost` e `remaining`
- [ ] Se o token sem escopos não funcionar, registrar o motivo e ajustar o plano (seção 20)

**Verificar:** a resposta traz o calendário de outra pessoa.

#### C33 · Cliente GraphQL

- [ ] Criar `client.ts` com `import "server-only"` e `githubGraphQL<T>()`
- [ ] Criar as classes de erro `GithubNotFoundError`, `GithubRateLimitedError` e `GithubUpstreamError`
- [ ] Testes com `fetch` simulado: sucesso, 401, 403/429, 502, `errors` no corpo, usuário nulo

```text
feat(github): add GraphQL client with typed errors
```

**Verificar:** os testes passam.

#### C34 · `fetchGrid` com cache

- [ ] Ativar `cacheComponents: true` no `next.config.ts`
- [ ] Criar `fetchGrid(username)` com `"use cache"`, `cacheLife("hours")` e `cacheTag("gh:" + username)`, normalizando o nome para minúsculas
- [ ] Em caso de erro do GitHub, devolver o último valor em cache quando existir
- [ ] Conferir a documentação do Next instalado para a sintaxe exata de cache

```text
feat(github): add fetchGrid with Cache Components
```

**Verificar:** duas chamadas seguidas para o mesmo usuário geram uma única requisição ao GitHub (veja o log do servidor).

#### C35 · Redis para limite de uso (sem commit)

- [ ] Criar um banco Redis gratuito na Upstash
- [ ] Copiar `UPSTASH_REDIS_REST_URL` e `UPSTASH_REDIS_REST_TOKEN` para `.env.local` e para a Vercel

#### C36 · Limite de uso por IP

- [ ] Instalar `@upstash/redis` e `@upstash/ratelimit`
- [ ] Criar `src/lib/ratelimit.ts` (janela deslizante, por exemplo 30 requisições por minuto por IP), lendo o IP com `headers()` no servidor da página e do route handler (sem usar middleware)
- [ ] Em desenvolvimento, sem as variáveis do Upstash, o limite fica desligado e registra um aviso
- [ ] Testes com um limitador falso

```text
feat: add per-IP rate limiting
```

**Verificar:** a 31ª chamada no mesmo minuto recebe o resultado de "limite excedido".

**Fim da Fase 1:** abrir PR de `feat/phase-1-core` para `main` e fazer o merge com o CI verde.

---

### Fase 2: Player (C37 a C49)

Branch: `feat/phase-2-player`. Objetivo: tocar a grade no navegador, com os três modos e todos os controles.

#### C37 · Grade de exemplo

- [ ] Criar `src/lib/music/sampleGrid.ts` com um gerador determinístico de grade simulada a partir de um texto (semente), com semanas de pausa e fins de semana mais leves
- [ ] Testes: mesmo texto gera a mesma grade; semanas e níveis dentro dos limites

```text
feat(music): add deterministic sample grid generator
```

**Verificar:** os testes passam.

#### C38 · Desenho da grade

- [ ] Criar `components/player/GridCanvas.tsx` (`'use client'`) com `devicePixelRatio`, passo entre 12 e 18 px, rótulos de meses e rótulos de linhas conforme o modo
- [ ] Ler as cores dos tokens do tema e redesenhar ao trocar o tema
- [ ] Criar uma página temporária `src/app/dev/page.tsx` com a grade de exemplo (remover no C53)

```text
feat(player): draw contribution grid on canvas
```

**Verificar:** `/dev` mostra a grade nítida nos dois temas; no celular ela rola na horizontal.

#### C39 · Clique e pintura

- [ ] Implementar a função pura `hitTest(x, y, layout)` e testá-la
- [ ] Pintura com mouse (arrastar) e toque simples no celular; clicar numa célula com o mesmo nível do pincel apaga

```text
feat(player): add cell hit-testing and painting
```

**Verificar:** os testes passam; pintar e apagar funcionam no `/dev`.

#### C40 · Interface da engine de áudio

- [ ] Instalar `tone`
- [ ] Criar `lib/audio/engine.ts` (interface da seção 10) e `toneEngine.ts` carregando o Tone com `import()` dinâmico
- [ ] Iniciar o contexto de áudio somente dentro de um clique
- [ ] Teste de componente: o Tone não aparece no bundle inicial da página

```text
feat(audio): add engine interface and lazy Tone.js loader
```

**Verificar:** o JavaScript inicial da página não inclui o Tone; um clique carrega o pacote.

#### C41 · Timbres melódicos

- [ ] Criar `instruments.ts` com marimba, sino, sintetizador, chiptune e suave (seção 9)
- [ ] Liberar os nós do timbre anterior ao trocar de timbre

```text
feat(audio): add five melodic timbres
```

**Verificar:** em uma página de teste, cada timbre toca uma nota audível e a troca não deixa som preso.

#### C42 · Kit de bateria

- [ ] Criar `drums.ts` com as sete peças (seção 9), usando `MembraneSynth`, `NoiseSynth` e `MetalSynth`

```text
feat(audio): add synthesized drum kit
```

**Verificar:** cada peça soa distinta e nenhuma fica sem decaimento.

#### C43 · Agendador e mixagem

- [ ] Implementar `play`, `update`, `setSequence` e `stop` com `Transport` e antecipação de cerca de 150 ms
- [ ] Mixagem: ganho master, reverb com mistura seca/molhada e compressor no final
- [ ] Parar com rampa curta de volume, sem estalo
- [ ] Ler a configuração no momento de agendar cada passo, para mudanças ao vivo

```text
feat(audio): add scheduler with live config updates
```

**Verificar:** tocar a grade de exemplo e trocar timbre, andamento e modo durante a reprodução não gera falhas nem estalos.

#### C44 · Transporte e cursor sincronizado

- [ ] Criar `Transport.tsx` (Tocar/Parar, Repetir, status com semana e data)
- [ ] Desenhar o cursor a partir de uma fila de passos com horário do relógio de áudio, usando `requestAnimationFrame`
- [ ] No celular, rolar a grade para acompanhar o cursor

```text
feat(player): add transport controls with synchronized playhead
```

**Verificar:** o cursor acompanha o som sem atraso perceptível; ao parar, o cursor some.

#### C45 · Controles de modo e som

- [ ] Criar `ModeSwitch.tsx` e `SoundControls.tsx` com `ToggleGroup`, `Select` e `Slider` do shadcn
- [ ] Mostrar a frase de ajuda de cada modo
- [ ] Desabilitar escala, tom, registro e timbre no modo bateria

```text
feat(player): add mode and sound controls
```

**Verificar:** todos os controles têm `<label>` e funcionam só com teclado.

#### C46 · Pincel com prévia sonora

- [ ] Criar `BrushPicker.tsx` (intensidades 0 a 4, `role="radiogroup"`)
- [ ] Tocar uma prévia curta ao pintar uma célula

```text
feat(player): add brush picker with audio preview
```

**Verificar:** pintar uma célula toca a nota ou a peça correspondente ao modo atual.

#### C47 · Montagem do player

- [ ] Criar `PlayerClient.tsx` reunindo grade, transporte, controles e pincel
- [ ] Guardar a grade editada à mão em `useState`; o estado de reprodução em `useRef`
- [ ] Liberar a engine e cancelar o `requestAnimationFrame` ao desmontar
- [ ] Usar o `PlayerClient` na página `/dev`

```text
feat(player): assemble PlayerClient
```

**Verificar:** tocar do início ao fim nos três modos, com e sem repetição, sem erros no console.

#### C48 · E2E do player

- [ ] Criar `e2e/player.spec.ts`: clicar em Tocar muda o botão para Parar e mostra o status com a semana; trocar o modo muda os rótulos da esquerda; pintar uma célula muda a contagem de dias ativos

```text
test(e2e): add player smoke test
```

**Verificar:** `pnpm e2e` passa localmente e no CI.

#### C49 · Teste manual de áudio (sem commit)

- [ ] Reprodução contínua de 3 minutos em Chrome, Firefox e Safari
- [ ] Aba em segundo plano por 60 segundos, com a música tocando
- [ ] Trocas rápidas de modo, timbre e andamento durante a reprodução
- [ ] Registrar problemas e corrigir em commits `fix(audio): ...`

**Fim da Fase 2:** abrir PR de `feat/phase-2-player` para `main`.

---

### Fase 3: Compartilhar e lançar o MVP (C50 a C67)

Branch: `feat/phase-3-share`. Objetivo: páginas reais, link compartilhável, exportação MIDI e a versão 0.1.0 no ar.

#### C50 · Página do usuário

- [ ] Criar `app/u/[username]/page.tsx` (Server Component): validar com `usernameSchema`, aplicar o limite de uso, chamar `fetchGrid` e renderizar o `PlayerClient`
- [ ] Cabeçalho com avatar, nome e total de contribuições do ano

```text
feat: add user page with data loading
```

**Verificar:** `/u/torvalds` mostra a grade real e toca.

#### C51 · Estados de erro

- [ ] Criar `not-found.tsx` (usuário inexistente, com campo para tentar outro nome) e `error.tsx` (falha do GitHub ou limite de uso, com botão "Tentar de novo")
- [ ] Tratar perfil sem contribuições (grade vazia tocável e mensagem)
- [ ] Testes de componente das três situações

```text
feat: add not-found and error states for user page
```

**Verificar:** um nome inexistente, um nome inválido e um erro simulado mostram mensagens claras.

#### C52 · Configuração sincronizada com a URL

- [ ] Instalar `nuqs` e adicionar o adaptador do App Router no layout
- [ ] Ligar os controles aos parâmetros de `config.ts`; valores inválidos voltam ao padrão sem erro
- [ ] Teste e2e: mudar o modo atualiza `?m=` e recarregar a página mantém a escolha

```text
feat(player): sync sound config with URL via nuqs
```

**Verificar:** abrir o mesmo link em outro navegador toca a mesma música.

#### C53 · Página inicial

- [ ] Criar `UserForm.tsx` (valida o nome, normaliza para minúsculas e navega para `/u/<nome>`)
- [ ] Reescrever `app/page.tsx`: título, frase de apoio, formulário, exemplo tocando com a grade de exemplo, link para `/sobre`
- [ ] Remover a página temporária `/dev`

```text
feat: add landing page with username form
```

**Verificar:** digitar um nome e confirmar leva ao player; o exemplo toca sem digitar nada.

#### C54 · Imagem de pré-visualização e metadados

- [ ] Criar `app/u/[username]/opengraph-image.tsx` com `ImageResponse` (1200×630, tema escuro, grade, nome e título do projeto)
- [ ] Implementar `generateMetadata` (título e descrição com o nome de usuário) e `metadataBase` com `NEXT_PUBLIC_SITE_URL`
- [ ] Reaproveitar o `fetchGrid` (mesmo cache)

```text
feat: add dynamic Open Graph image and page metadata
```

**Verificar:** abrir `/u/torvalds/opengraph-image` mostra a imagem; um validador de pré-visualização de links mostra título e imagem.

#### C55 · Exportar MIDI

- [ ] Instalar `midi-writer-js`
- [ ] Criar `lib/export/midi.ts`: converter `Sequence` em arquivo `.mid` com o andamento da configuração
- [ ] Bateria no canal 10, com números do General MIDI: bumbo 36, caixa 38, palma 39, chimbal 42, tom 45, prato 49, sino 56
- [ ] Testes: o arquivo começa com `MThd`; o número de notas bate com o número de eventos

```text
feat(export): add MIDI export
```

**Verificar:** o arquivo gerado abre em um editor ou DAW e soa como a música tocada.

#### C56 · Menu de compartilhar

- [ ] Criar `ShareMenu.tsx`: copiar link (com alternativa quando a área de transferência é recusada), baixar MIDI
- [ ] Avisar com `Sonner` ("Link copiado", "Arquivo baixado")

```text
feat: add share menu with copy link and MIDI download
```

**Verificar:** copiar e colar o link em outra aba reproduz a mesma configuração.

#### C57 · Página "Sobre"

- [ ] Criar `app/sobre/page.tsx`: o que é o projeto, quais dados são lidos (públicos), que nada é armazenado além do cache, aviso de que não é afiliado ao GitHub, créditos das bibliotecas

```text
feat: add about and privacy page
```

**Verificar:** a página abre pelo rodapé e está em linguagem simples.

#### C58 · Cabeçalhos de segurança

- [ ] Adicionar em `next.config.ts` os cabeçalhos `Content-Security-Policy`, `X-Content-Type-Options` e `Referrer-Policy`
- [ ] Começar com `Content-Security-Policy-Report-Only`, ajustar e só então ativar
- [ ] Liberar o que o Tone.js exigir (por exemplo `worker-src blob:`), conferindo no console do navegador

```text
feat: add security headers and Content-Security-Policy
```

**Verificar:** nenhum bloqueio de CSP no console ao tocar, trocar de tema e abrir a imagem OG.

#### C59 · Acessibilidade

- [ ] Atalho de teclado Espaço para tocar/parar (quando o foco está no corpo da página)
- [ ] `aria-label` no canvas com o resumo ("Grade de contribuições de torvalds, 214 dias ativos") e tabela resumida por mês visível só para leitores de tela
- [ ] Foco visível em todos os controles; respeitar `prefers-reduced-motion`

```text
feat(a11y): add keyboard shortcut, labels and screen reader summary
```

**Verificar:** navegar por todo o player só com o teclado; testar com um leitor de tela.

#### C60 · Testes automáticos de acessibilidade

- [ ] Instalar `@axe-core/playwright`
- [ ] Rodar o axe na landing, no player e nas páginas de erro, nos dois temas

```text
test(a11y): add axe checks to e2e
```

**Verificar:** nenhuma violação de nível sério ou crítico.

#### C61 · Ajustes para celular

- [ ] Contêiner da grade com rolagem horizontal e cursor que acompanha
- [ ] Toque simples pinta; arrastar rola (sem pintar)
- [ ] Respeitar as áreas seguras do aparelho (`env(safe-area-inset-*)`) e empilhar os controles em uma coluna em telas estreitas

```text
fix(ui): polish layout and touch interactions on mobile
```

**Verificar:** testar em iOS Safari e Android Chrome reais; sem rolagem horizontal da página inteira.

#### C62 · E2E dos fluxos principais

- [ ] Simular a API do GitHub com as fixtures (por exemplo, interceptando as requisições do servidor ou usando um servidor falso)
- [ ] Cobrir: landing → player; nome inexistente; nome inválido; parâmetros inválidos; menu de compartilhar; baixar MIDI

```text
test(e2e): cover main user flows with mocked GitHub API
```

**Verificar:** `pnpm e2e` verde localmente e no CI.

#### C63 · Métricas de uso

- [ ] Instalar `@vercel/analytics` e `@vercel/speed-insights` e adicionar os componentes ao layout
- [ ] Registrar no servidor (sem dados pessoais): nome de usuário consultado em minúsculas, `rateLimit.remaining`, tempo de resposta e tipo de falha

```text
chore: add Vercel Analytics and Speed Insights
```

**Verificar:** os eventos aparecem no painel da Vercel após alguns acessos.

#### C64 · Orçamento de desempenho

- [ ] Medir o JavaScript inicial e o LCP (metas na seção 16); usar o analisador de bundle do Next
- [ ] Confirmar que o Tone.js só carrega no primeiro Tocar
- [ ] Corrigir o que passar do orçamento

```text
perf: meet bundle size and LCP budget
```

**Verificar:** JavaScript inicial abaixo de 150 KB gzip e LCP abaixo de 2,5 s em 4G simulado. Se nada precisar mudar, pule o commit.

#### C65 · README final

- [ ] Reescrever o `README.md`: o que é, captura de tela, como rodar, variáveis de ambiente, scripts, arquitetura em resumo, como contribuir, licença

```text
docs: write README with setup and architecture overview
```

**Verificar:** uma pessoa nova consegue rodar o projeto só seguindo o README.

#### C66 · Aceite do MVP (sem commit)

- [ ] Percorrer os 10 critérios da seção 19, incluindo aparelhos reais
- [ ] Abrir uma issue para cada critério que falhar e corrigir com `fix(...)` antes da versão

#### C67 · Versão 0.1.0

- [ ] Atualizar a versão no `package.json` e criar `CHANGELOG.md`
- [ ] Depois do merge do PR da fase, criar a tag `v0.1.0` e a release no GitHub
- [ ] Confirmar o deploy de produção

```text
chore(release): 0.1.0
```

**Verificar:** o site no ar cumpre os 10 critérios da seção 19.

---

### Fase 4: Ampliar (C68 a C74)

Branch: `feat/phase-4-expand`.

#### C68 · Route handler de contribuições

- [ ] Criar `app/api/contributions/[username]/route.ts` (`GET`) com os códigos e o cabeçalho de cache da seção 12
- [ ] Testes: 200, 404, 429 e 502

```text
feat(api): add contributions route handler
```

**Verificar:** `curl /api/contributions/torvalds` devolve a grade em JSON.

#### C69 · Escolha de ano

- [ ] Estender a consulta com `from` e `to` (intervalo de um ano) e o parâmetro `y`
- [ ] Criar o seletor de ano; atualizar a imagem OG e a chave de cache por ano
- [ ] Testes: grade de anos passados alinhada pelo domingo; `y` inválido volta ao último ano

```text
feat: add year selection
```

**Verificar:** trocar o ano muda a grade e a música, e o link mantém `?y=`.

#### C70 · Exportar WAV

- [ ] Implementar `renderOffline` na engine e `lib/export/wav.ts` (PCM de 16 bits)
- [ ] Mostrar progresso e limitar a duração máxima
- [ ] Adicionar "Baixar WAV" ao menu de compartilhar

```text
feat(export): add WAV export via offline rendering
```

**Verificar:** o WAV baixado soa igual ao que foi tocado.

#### C71 · Rotas por idioma

- [ ] Instalar `next-intl`
- [ ] Mover as rotas para o segmento `[locale]`, com pt-BR como padrão sem prefixo na URL

```text
refactor: move routes under locale segment
```

**Verificar:** todas as rotas e links existentes continuam funcionando.

#### C72 · Extrair os textos

- [ ] Mover todos os textos da interface para `messages/pt-BR.json`
- [ ] Revisar os textos de erro e de acessibilidade

```text
feat(i18n): extract UI strings to message files
```

**Verificar:** a interface é idêntica, agora lendo os textos dos arquivos de mensagens.

#### C73 · Inglês e seletor de idioma

- [ ] Criar `messages/en.json` e o seletor de idioma
- [ ] Adicionar `hreflang` nos metadados e traduzir a imagem OG e a página "Sobre"

```text
feat(i18n): add English translations and language switcher
```

**Verificar:** `/en/u/torvalds` abre em inglês e o link compartilhado mantém o idioma.

#### C74 · Versão 0.2.0

```text
chore(release): 0.2.0
```

**Verificar:** CHANGELOG atualizado, tag `v0.2.0` criada e deploy confirmado.

---

### Fase 5: Extras e versão 1.0 (C75 a C79)

Branch: `feat/phase-5-extras`.

#### C75 · Contagem real no modo dia a dia

- [ ] Classificar `Day.count` por percentil dentro do ano e usar o resultado como altura da nota
- [ ] Adicionar a opção `pitchSource: "level" | "count"` ao `Config` e ao parâmetro de URL `p`
- [ ] Testes: mais commits geram nota mais aguda; dias sem commit continuam sendo pausa

```text
feat(music): classify real contribution counts by percentile
```

**Verificar:** os testes passam e os snapshots do modo `level` não mudam.

#### C76 · Controle de contagem real

- [ ] Adicionar o interruptor "Usar contagem real de commits" nos controles do modo dia a dia

```text
feat(player): add toggle for real-count pitch
```

**Verificar:** alternar muda a melodia ao vivo e atualiza a URL.

#### C77 · Duas vozes

- [ ] Estender `buildSequence` para duas grades simultâneas (timbres diferentes e panorama esquerda/direita)
- [ ] Testes: os passos das duas vozes ficam alinhados pela semana

```text
feat(music): support two-voice sequences
```

**Verificar:** os testes passam.

#### C78 · Modo duelo

- [ ] Criar a página `app/duel/[a]/[b]/page.tsx`, com duas grades e um único transporte
- [ ] Imagem OG do duelo, mostrando as duas grades
- [ ] Teste e2e do fluxo

```text
feat: add two-user duel mode
```

**Verificar:** abrir `/duel/<usuario-a>/<usuario-b>` com dois usuários reais toca as duas vozes juntas.

#### C79 · Versão 1.0.0

- [ ] Revisar a seção 19 completa, a acessibilidade e o desempenho
- [ ] Atualizar README, CHANGELOG, versão e tag `v1.0.0`

```text
chore(release): 1.0.0
```

**Verificar:** CI verde, deploy de produção confirmado e release publicada no GitHub.

---

## 19. Critérios de aceite do MVP

1. Digitar um usuário público existente abre `/u/[username]` com a grade correta e o total de contribuições do ano.
2. Tocar reproduz a música completa nos três modos, com o cursor sincronizado ao som.
3. Trocar escala, tom, registro, timbre, andamento, reverb e volume muda o som durante a reprodução, sem estalos.
4. A URL reflete a configuração; abrir o link em outro navegador reproduz a mesma música.
5. Colar o link numa rede social mostra a imagem com a grade do usuário.
6. Baixar o MIDI gera um arquivo que abre em um editor musical e soa como o que foi tocado.
7. Usuário inexistente, limite de uso e falha do GitHub mostram mensagens claras, sem tela quebrada.
8. Funciona em Chrome, Firefox e Safari no desktop e em iOS Safari e Android Chrome, em tema claro e escuro.
9. Tudo é utilizável só com teclado; contraste AA; sem áudio automático.
10. CI verde; nenhuma credencial exposta no cliente; limite de uso ativo.

---

## 20. Riscos e perguntas em aberto

| Item | Risco ou dúvida | Mitigação ou decisão pendente |
| --- | --- | --- |
| Limite do GitHub | Pico de uso esgota os 5.000 pontos/hora | Cache longo, limite por IP, depois GitHub App |
| Token e escopos | Comportamento de tokens de granularidade fina para outros usuários | Testar na Fase 1; usar token clássico sem escopos no MVP |
| Áudio em segundo plano | Falhas com a aba oculta | Validar o relógio do Tone.js; avisar na interface se necessário |
| iOS | Interruptor de silêncio e políticas de áudio | Teste em aparelho real na Fase 3 |
| Segurança do Next | Releases mensais de segurança | Renovate, política de atualização semanal |
| Uso comercial | Hobby da Vercel é não comercial | Definir se haverá monetização antes de publicar |
| Contagem real | Modo dia a dia hoje usa só 5 níveis | Fase 5 usa `Day.count` por percentil |
| Nome e marca | Nome "commiTune" disponível como domínio e handle? | Verificar domínio e handle antes de divulgar |
| i18n | pt-BR primeiro ou bilíngue desde o início? | Decisão: pt-BR no MVP, `next-intl` na Fase 4 |
| Privacidade | Mostrar dados de terceiros sem consentimento | Só dados públicos; avaliar opção de "não listar meu perfil" |

---

## 21. Referências verificadas em 9/12/2026

- Blog do Next.js (versão estável atual 16.5, lançada em 2/12/2026; release de segurança programada para 15/12/2026): https://nextjs.org/blog
- shadcn/ui com Tailwind v4 e React 19: https://ui.shadcn.com/docs/tailwind-v4
- Limites da API GraphQL do GitHub: https://docs.github.com/en/graphql/overview/rate-limits-and-query-limits-for-the-graphql-api
- Plano Hobby da Vercel: https://vercel.com/docs/plans/hobby
- Tone.js: https://github.com/Tonejs/Tone.js e https://www.npmjs.com/package/tone

Confirme versões exatas de bibliotecas (Tone.js, nuqs, midi-writer-js, Vitest, Playwright) no momento do `pnpm add`, pois mudam com frequência.
