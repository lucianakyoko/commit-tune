# Commit Tune: Especificação

> Atualizado em 10 de dezembro de 2026 · Versões de tecnologias verificadas em 9 de dezembro de 2026
> Idioma da interface: pt-BR no lançamento, inglês depois

---

## 1. Visão geral

**O que é.** Um site onde qualquer pessoa digita um nome de usuário do GitHub e ouve o próprio gráfico de contribuições como música. Cada quadradinho do gráfico vira som. A pessoa escolhe como a grade é lida, a escala, o tom, o timbre e o andamento, e compartilha um link que toca exatamente a música que ela configurou.

**Para quem.** Desenvolvedores curiosos. O uso é lúdico: ver e ouvir como o ritmo de trabalho de um ano se reflete em tom musical.

**Princípios.**

1. **Inútil de propósito, impecável na execução.** O valor é o encanto, então som e visual precisam ser bons.
2. **O link é o produto.** Toda configuração vive na URL. Colar o link numa rede social mostra a grade da pessoa numa imagem de pré-visualização.
3. **Nenhum dado pessoal armazenado.** Lemos só dados públicos do GitHub, guardamos em cache por algumas horas e nada além disso.
4. **Núcleo musical puro e testável.** A regra "grade vira notas" não depende de navegador, áudio nem React.

**Nome.** O projeto se chama **Commit Tune**. Em repositório, domínio, pacote, pasta, `User-Agent` usa-se `commit-tune`, tudo minúsculo.

**Terminologia.** `username` é o nome de usuário público do GitHub que a pessoa digita (por exemplo, `torvalds`). **Não existe login, senha, conta nem autenticação para quem usa o site.** A única credencial do projeto é o `GITHUB_TOKEN`, que pertence ao próprio site, fica só no servidor e serve para ler dados públicos.

### Escopo do MVP

- Página inicial com campo de usuário e um exemplo tocando.
- Página `/u/[username]` com grade, player e controles.
- Três modos de leitura: piano roll, dia a dia e bateria.
- Sete escalas, 12 tons, 3 registros, 5 timbres, andamento, reverb e volume.
- Pintar a grade à mão (modo "brincar", sem alterar os dados reais).
- Link compartilhável com a configuração na URL e imagem de pré-visualização dinâmica.
- Exportar MIDI.
- Tema claro e escuro, layout responsivo, uso completo por teclado.

### Depois do MVP

- Escolher o ano (histórico).
- Exportar WAV.
- Inglês (internacionalização).
- Modo dia a dia usando a contagem real de commits, não só os 5 níveis.
- Comparar dois usuários lado a lado (duas vozes).

### Fora de escopo

Autenticação de qualquer tipo, banco de dados, ranking entre usuários, upload de áudio e edição de arranjos.

---

## 2. Stack

| Camada        | Tecnologia                                                                                          | Papel                                              |
| ------------- | --------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| Framework     | **Next.js 16.5** (App Router, Turbopack, Cache Components)                                          | Páginas, rotas, imagem OG, cache                   |
| UI            | **React 19**                                                                                        | Componentes                                        |
| Linguagem     | **TypeScript** em modo `strict`                                                                     | Tipagem de ponta a ponta                           |
| Estilos       | **Tailwind CSS v4**                                                                                 | Utilitários e tokens de tema em CSS                |
| Componentes   | **shadcn/ui**                                                                                       | Select, Slider, ToggleGroup, Dialog etc.           |
| Animações     | **tw-animate-css**                                                                                  | Substitui o `tailwindcss-animate`, descontinuado   |
| Ícones        | **lucide-react**                                                                                    | Ícones                                             |
| Validação     | **zod**                                                                                             | Nome de usuário, query string e resposta do GitHub |
| Estado na URL | **nuqs**                                                                                            | Search params tipados                              |
| Áudio         | **Tone.js** (carregado sob demanda)                                                                 | Agendador, sintetizadores, reverb                  |
| MIDI          | **midi-writer-js**                                                                                  | Exportar `.mid`                                    |
| Dados         | **GitHub GraphQL API v4** via `fetch`                                                               | Calendário de contribuições                        |
| Limite de uso | **Upstash Redis** + `@upstash/ratelimit`                                                            | Proteger o token do GitHub                         |
| Testes        | **Vitest** + Testing Library; **Playwright**                                                        | Unidade, componente e ponta a ponta                |
| Qualidade     | **ESLint** (flat config), **Prettier** + `prettier-plugin-tailwindcss`, **Husky** + **lint-staged** | Padronização                                       |
| Deploy        | **Vercel**                                                                                          | Hospedagem                                         |
| Pacotes       | **pnpm**                                                                                            | Gerenciador                                        |
| Fontes        | `next/font`: Space Grotesk (títulos), Inter (texto), JetBrains Mono (dados)                         | Tipografia                                         |

**Pontos de atenção.**

- O Next.js publica **correções de segurança mensais em data programada** (a próxima está anunciada para 15/12/2026). Atualize o patch logo após cada release.
- `next lint` foi descontinuado: rode o ESLint diretamente (`eslint .`).
- Use a versão LTS atual do Node e confira o campo `engines` do Next instalado.
- O cache do Next 16 usa `"use cache"`, `cacheLife` e `cacheTag`, habilitado por `cacheComponents: true` no `next.config.ts`. Confira a documentação da versão instalada antes de implementar.

---

## 3. Arquitetura

### Camadas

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

| Módulo            | Pode importar                              | Não pode importar           |
| ----------------- | ------------------------------------------ | --------------------------- |
| `lib/music`       | só TypeScript puro                         | DOM, Web Audio, React, Next |
| `lib/github`      | `zod`, `server-only`, tipos de `lib/music` | React, DOM                  |
| `lib/audio`       | tipos de `lib/music`, Tone.js              | React, Next                 |
| `lib/export`      | `lib/music`, `midi-writer-js`              | React, DOM                  |
| `components/`     | todos os `lib/*`, exceto `github`          | `lib/github`                |
| `app/` (servidor) | `lib/github`, `lib/music`                  | `lib/audio`                 |

A regra central: **`lib/music` é uma função pura.** Recebe a grade e a configuração e devolve uma lista de passos com eventos. Isso torna os testes simples, permite exportar MIDI sem tocar nada e permite renderizar áudio offline.

### Servidor e cliente

- **Servidor:** busca de dados, cache, validação do nome de usuário, imagem OG e limite de uso.
- **Cliente:** canvas, áudio, controles e estado de reprodução, tudo o que depende de `window`, `AudioContext` ou de um clique.
- A página `/u/[username]` busca a grade no servidor e a entrega como prop serializável ao componente de cliente `PlayerClient`, então o primeiro quadro já chega com a grade desenhada.

### Fluxo

1. A pessoa abre `/u/maria?m=day&s=blues`.
2. O servidor valida `maria` (regex + zod) e os parâmetros (zod com valores padrão).
3. `fetchGrid("maria")` consulta o cache e, se não houver, chama o GitHub.
4. A página renderiza o `PlayerClient` com a grade e a configuração inicial.
5. No primeiro clique em Tocar, o cliente importa o Tone.js, cria o `AudioContext` e inicia o agendador.
6. Mudanças nos controles atualizam a URL (via `nuqs`, sem recarregar) e a engine aplica a mudança ao vivo.

### Estado

| Estado                        | Onde vive                              | Motivo                                    |
| ----------------------------- | -------------------------------------- | ----------------------------------------- |
| Configuração musical          | **URL** (`nuqs`)                       | Compartilhável, recarregável, testável    |
| Grade de dados reais          | Prop do servidor                       | Imutável                                  |
| Grade editada à mão           | `useState` no cliente                  | Efêmero, não vai para a URL               |
| Reprodução (tocando, posição) | `useRef` + `useState` mínimo           | Atualiza a 60 fps, evita re-render pesado |
| Tema                          | `next-themes` / `prefers-color-scheme` | Padrão                                    |

---

## 4. Estrutura de pastas

```
commit-tune/
├─ src/
│  ├─ app/
│  │  ├─ layout.tsx                     # fontes, tema, metadata base
│  │  ├─ page.tsx                       # landing: campo de usuário + exemplo
│  │  ├─ u/[username]/
│  │  │  ├─ page.tsx                    # Server Component: busca dados
│  │  │  ├─ opengraph-image.tsx         # pré-visualização dinâmica
│  │  │  ├─ not-found.tsx               # usuário não existe
│  │  │  └─ error.tsx                   # falha do GitHub / limite de uso
│  │  ├─ api/contributions/[username]/route.ts
│  │  ├─ sobre/page.tsx                 # privacidade, créditos, aviso de marca
│  │  └─ globals.css                    # Tailwind v4, tokens de tema
│  ├─ components/
│  │  ├─ ui/                            # gerado pelo shadcn
│  │  ├─ player/
│  │  │  ├─ PlayerClient.tsx
│  │  │  ├─ GridCanvas.tsx              # desenho, hit-test, pintura
│  │  │  ├─ Transport.tsx               # tocar/parar, repetir, status
│  │  │  ├─ ModeSwitch.tsx
│  │  │  ├─ SoundControls.tsx
│  │  │  └─ BrushPicker.tsx
│  │  ├─ UserForm.tsx
│  │  └─ ShareMenu.tsx                  # copiar link, exportar MIDI
│  └─ lib/
│     ├─ music/                         # types, scales, mapping, sequence, sampleGrid, __tests__
│     ├─ audio/                         # engine, toneEngine, instruments, drums
│     ├─ export/                        # midi, wav
│     ├─ github/                        # client, query, schema, toGrid, username
│     ├─ config.ts                      # schema zod da query string + padrões
│     ├─ env.ts                         # variáveis de ambiente validadas
│     ├─ ratelimit.ts
│     └─ dates.ts                       # datas sem fuso
├─ e2e/                                 # Playwright
├─ .env.example
└─ AGENTS.md
```

---

## 5. Modelo de dados

```ts
// lib/music/types.ts
export type Level = 0 | 1 | 2 | 3 | 4;

/** Um dia do calendário. `date` é "YYYY-MM-DD", sem fuso. */
export interface Day {
  date: string;
  count: number; // contribuições reais
  level: Level; // intensidade 0–4, como no GitHub
  weekday: 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0 = domingo
}

/**
 * Grade de 53 semanas × 7 dias.
 * Índice da célula = coluna * 7 + linha. Linha 0 = domingo.
 * `null` marca dias que ainda não aconteceram.
 */
export interface Grid {
  username: string; // nome de usuário público do GitHub
  name?: string;
  avatarUrl?: string;
  from: string; // "YYYY-MM-DD"
  to: string;
  total: number;
  cols: number; // 53 (ou 52/53 conforme o intervalo)
  cells: (Day | null)[];
}

export type Mode = "roll" | "day" | "drums";
export type ScaleId = "pentMaj" | "pentMin" | "major" | "minor" | "dorian" | "blues" | "whole";
export type TimbreId = "marimba" | "bell" | "synth" | "chip" | "soft";

export interface Config {
  mode: Mode;
  scale: ScaleId;
  root: number; // 0–11 (Dó = 0)
  octave: 2 | 3 | 4;
  timbre: TimbreId;
  bpm: number; // 60–200
  reverb: number; // 0–100
  volume: number; // 0–100
  loop: boolean;
}

export type DrumPiece = "cowbell" | "clap" | "crash" | "tom" | "hat" | "snare" | "kick";

export type NoteEvent =
  | { kind: "note"; midi: number; velocity: number; durationSteps: number }
  | { kind: "drum"; piece: DrumPiece; velocity: number };

/** Um passo de tempo da música. */
export interface Step {
  index: number; // posição na sequência
  col: number; // coluna da grade (cursor visual)
  cellIndexes: number[]; // células acesas neste passo
  events: NoteEvent[];
}

export interface Sequence {
  steps: Step[];
  stepBeats: number; // duração de um passo em batidas (0,5 ou 0,25)
}
```

**Armadilha de datas.** Nunca converta `"YYYY-MM-DD"` com `new Date("2026-03-04")`: o texto é lido como UTC e pode cair no dia anterior em fusos negativos (o Brasil é UTC−3). Trate datas como texto ou construa com `new Date(ano, mês − 1, dia)`, centralizado em `lib/dates.ts`.

---

## 6. Integração com o GitHub

### Fonte de dados

Use a **API GraphQL oficial**: ela é estável e traz a contagem exata por dia. Não raspe o HTML de `github.com/users/<username>/contributions` em produção, porque a marcação pode mudar sem aviso.

### Consulta

```graphql
query Calendar($username: String!, $from: DateTime, $to: DateTime) {
  rateLimit {
    cost
    remaining
    resetAt
  }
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

- `login` é o nome que a **API do GitHub** dá ao nome de usuário. No nosso código o conceito se chama `username`, e `toGrid` converte `user.login` em `Grid.username`.
- Sem `from` e `to`, a API devolve o último ano, que é o que o MVP usa. Com os dois (escolha de ano), o intervalo máximo é de um ano.
- `contributionLevel` vem como texto: `NONE` → 0, `FIRST_QUARTILE` → 1, `SECOND_QUARTILE` → 2, `THIRD_QUARTILE` → 3, `FOURTH_QUARTILE` → 4.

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
      "User-Agent": "commit-tune",
    },
    body: JSON.stringify({ query, variables }),
  });
  if (!res.ok) throw new GithubHttpError(res.status);
  const json = await res.json();
  if (json.errors?.length) throw new GithubGraphQLError(json.errors);
  return json.data as T;
}
```

Valide a resposta com zod antes de converter para `Grid`: se o formato mudar, o erro aparece na validação e não como um `undefined` perdido no player.

### Token

- Para dados **públicos**, um token clássico **sem nenhum escopo** basta no MVP. Confirme com um usuário real antes de seguir: tokens de granularidade fina podem ter restrições para consultar outros usuários.
- Se o projeto crescer, migre para um **GitHub App**.
- O token existe só como variável de ambiente do servidor.

### Limites da API

| Limite                                    | Valor (documentação do GitHub)  |
| ----------------------------------------- | ------------------------------- |
| Primário, token pessoal                   | 5.000 pontos por hora           |
| Nós por chamada                           | 500.000                         |
| Concorrência (secundário)                 | até 100 requisições simultâneas |
| Pontos por minuto no GraphQL (secundário) | até 2.000                       |

A consulta do calendário é barata (normalmente 1 ponto; confira em `rateLimit.cost`). Com cache de algumas horas por usuário, milhares de usuários distintos por hora cabem no limite de um token.

### Cache

- `fetchGrid` usa `"use cache"`, `cacheLife("hours")` e `cacheTag("gh:" + username)`.
- Normalize o nome de usuário para minúsculas antes de formar a chave, para não consultar duas vezes o mesmo perfil.
- Se o GitHub falhar, sirva o último valor em cache quando existir, em vez de mostrar erro.

### Casos especiais

| Situação                                              | Comportamento                                                             |
| ----------------------------------------------------- | ------------------------------------------------------------------------- |
| Usuário não existe (`user` nulo) ou é uma organização | `notFound()`: página amigável com campo para tentar outro nome            |
| Perfil sem contribuições no ano                       | Grade vazia tocável (silêncio) com mensagem explicando                    |
| Contribuições privadas                                | Só entram se a pessoa ativou essa opção no perfil; mostrar aviso discreto |
| Limite do GitHub ou da aplicação excedido             | Página de erro com o tempo estimado de retorno                            |

### Validação do nome de usuário

Nomes do GitHub têm 1 a 39 caracteres, só letras, números e hífens, sem hífen no começo ou no fim.

```ts
export const usernameSchema = z
  .string()
  .trim()
  .min(1)
  .max(39)
  .regex(/^[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?$/);
```

---

## 7. Motor musical (`lib/music`)

### Grade

53 colunas (semanas) por 7 linhas (dias). Índice = `coluna * 7 + linha`; linha 0 é domingo e linha 6 é sábado. Níveis de 0 a 4. Células futuras são `null`.

### Escalas (semitons)

| ID        | Nome                       | Intervalos           |
| --------- | -------------------------- | -------------------- |
| `pentMaj` | Pentatônica maior (padrão) | 0, 2, 4, 7, 9        |
| `pentMin` | Pentatônica menor          | 0, 3, 5, 7, 10       |
| `major`   | Maior                      | 0, 2, 4, 5, 7, 9, 11 |
| `minor`   | Menor natural              | 0, 2, 3, 5, 7, 8, 10 |
| `dorian`  | Dórica                     | 0, 2, 3, 5, 7, 9, 10 |
| `blues`   | Blues                      | 0, 3, 5, 6, 7, 10    |
| `whole`   | Tons inteiros              | 0, 2, 4, 6, 8, 10    |

### Altura da nota

Dado um **grau** `d` (0, 1, 2, ...) e `n` notas na escala:

```
midi = 12 * (octave + 1) + root + 12 * floor(d / n) + intervals[d mod n]
```

Com `octave = 3` e `root = 0` (Dó), o grau 0 é Dó3 (MIDI 48). Frequência: `440 * 2^((midi − 69) / 12)`.

### Força por nível

| Nível    | 0            | 1    | 2    | 3    | 4    |
| -------- | ------------ | ---- | ---- | ---- | ---- |
| Velocity | 0 (silêncio) | 0,30 | 0,50 | 0,75 | 1,00 |

### Modos de leitura

|                  | Piano roll (`roll`)                         | Dia a dia (`day`)                                  | Bateria (`drums`)     |
| ---------------- | ------------------------------------------- | -------------------------------------------------- | --------------------- |
| Passo            | 1 coluna                                    | 1 dia (célula)                                     | 1 coluna              |
| Duração do passo | 1/2 batida                                  | 1/4 de batida                                      | 1/4 de batida         |
| Ordem            | colunas, da esquerda para a direita         | cronológica (coluna a coluna, de domingo a sábado) | colunas               |
| Soam juntos      | as 7 linhas da coluna (acorde)              | uma célula                                         | as 7 linhas da coluna |
| Altura           | grau = `6 − linha` (domingo é o mais agudo) | grau = `(nível − 1) * 2 + (linha mod 2)`           | não se aplica         |
| Duração da nota  | `passo * (0,6 + 0,5 * nível)`               | `passo * 1,7`                                      | não se aplica         |
| Volume           | `velocity * 0,9 / √(notas simultâneas)`     | `velocity * 0,8`                                   | `velocity * 0,9`      |
| Dia sem commit   | silêncio                                    | pausa (o tempo passa)                              | silêncio              |

No modo dia a dia, com só 5 níveis a altura varia pouco. Classificar a **contagem real** (`Day.count`) por percentil dentro do ano dá muito mais variedade melódica e fica como evolução.

### Bateria

| Linha | Dia     | Peça             | Síntese sugerida                                           |
| ----- | ------- | ---------------- | ---------------------------------------------------------- |
| 0     | domingo | `cowbell` (sino) | duas ondas quadradas (560 e 845 Hz) com filtro passa-banda |
| 1     | segunda | `clap` (palma)   | ruído em passa-banda com três ataques curtos               |
| 2     | terça   | `crash` (prato)  | ruído com passa-alta em 6 kHz, decaimento longo            |
| 3     | quarta  | `tom`            | seno com queda de 200 Hz para 105 Hz                       |
| 4     | quinta  | `hat` (chimbal)  | ruído com passa-alta em 7,5 kHz, decaimento curto          |
| 5     | sexta   | `snare` (caixa)  | ruído com passa-alta + tom triangular de 190 Hz            |
| 6     | sábado  | `kick` (bumbo)   | seno com queda de 140 Hz para 42 Hz                        |

Com Tone.js: `MembraneSynth` (bumbo, tom), `NoiseSynth` (caixa, chimbal, palma), `MetalSynth` (sino, prato).

### Timbres melódicos

| ID        | Nome         | Caráter                                                     |
| --------- | ------------ | ----------------------------------------------------------- |
| `marimba` | Marimba      | seno com sobretom em 4× e decaimento rápido                 |
| `bell`    | Sino         | síntese FM (modulador em 3,5×), decaimento longo            |
| `synth`   | Sintetizador | dois dentes de serra desafinados + passa-baixa com envelope |
| `chip`    | Chiptune     | onda quadrada, ataque instantâneo                           |
| `soft`    | Suave        | triangular + seno uma oitava abaixo                         |

### Função principal

```ts
// lib/music/sequence.ts
export function buildSequence(grid: Grid, config: Config): Sequence;
```

É **pura e determinística**: mesma entrada, mesma saída. Não conhece volume, reverb nem timbre (isso é da engine), e o `bpm` não entra aqui, só `stepBeats`. É a base dos testes, do MIDI e do render offline.

---

## 8. Engine de áudio (`lib/audio`)

Use **Tone.js** para o agendador (`Transport`), os sintetizadores e o reverb. Como o pacote é grande, **carregue-o com `import()` dinâmico no primeiro clique em Tocar**, nunca no carregamento da página.

```ts
// lib/audio/engine.ts
export interface AudioEngine {
  init(): Promise<void>; // chamar dentro de um clique
  play(seq: Sequence, cfg: AudioConfig, onStep: (s: Step) => void): void;
  update(cfg: Partial<AudioConfig>): void; // trocar timbre, bpm, volume ao vivo
  setSequence(seq: Sequence): void; // trocar modo ou dados sem parar
  stop(): void;
  renderOffline(seq: Sequence, cfg: AudioConfig): Promise<AudioBuffer>; // WAV
  dispose(): void;
}
```

**Comportamentos obrigatórios.**

- **Só inicia após um gesto da pessoa.** Chame `Tone.start()` dentro do clique de Tocar. O áudio nunca toca sozinho.
- **Mudanças ao vivo.** Timbre, andamento, escala, tom e modo mudam durante a reprodução: o agendador lê a configuração ao agendar cada passo, com antecipação de cerca de 150 ms.
- **Parar sem estalo.** Rampa curta de volume até zero ao parar, e restaurar depois.
- **Sincronia visual.** O cursor usa o relógio do áudio (`Transport` ou `context.currentTime`), nunca `setTimeout`. Desenhe com `requestAnimationFrame` consumindo uma fila de passos com horário.
- **Sem vazamento.** Libere sintetizadores e nós ao trocar de timbre e ao desmontar o componente.
- **Polifonia limitada** a 7 vozes e **compressor no master**, para evitar saturação quando muitas células acendem juntas.

**Plataformas.**

- **iOS Safari:** o interruptor de silêncio do aparelho pode afetar o Web Audio. Teste em dispositivo real.
- **Aba em segundo plano:** os timers do navegador são desacelerados. Valide que a música segue sem falhas por pelo menos 60 segundos com a aba oculta, em Chrome, Firefox e Safari.

---

## 9. Grade (`GridCanvas`)

- **Desenho:** `<canvas>` com `devicePixelRatio`. Redesenhe só quando mudam dados, tema, modo, tamanho ou a posição da reprodução.
- **Tamanho:** passo da grade entre 12 e 18 px, calculado pela largura disponível. No celular o contêiner rola na horizontal e o cursor acompanha a posição tocada.
- **Rótulos:** meses no topo (um por mudança de mês, com pelo menos 3 colunas de distância). À esquerda, os rótulos das linhas mudam com o modo: nome da nota (piano roll), dia da semana (dia a dia) ou instrumento (bateria).
- **Cursor:** faixa translúcida na coluna atual e anel nas células que estão soando.
- **Pintura (modo brincar):** clique ou arraste com o mouse; toque simples no celular (arrastar rola a tela). Clicar numa célula com o mesmo nível do pincel apaga, e cada pincelada toca uma prévia.
- **Cores:** leia os tokens do tema com `getComputedStyle` e redesenhe quando o tema mudar.
- **Acessibilidade:** `role="img"` com `aria-label` resumindo ("Grade de contribuições de maria, 214 dias ativos") e uma tabela visível só para leitores de tela com o resumo por mês.

---

## 10. Rotas e contratos

| Rota                            | Tipo                        | Função                                     |
| ------------------------------- | --------------------------- | ------------------------------------------ |
| `/`                             | Página                      | Landing: campo de usuário, exemplo tocando |
| `/u/[username]`                 | Página (servidor + cliente) | Player do usuário                          |
| `/u/[username]/opengraph-image` | Imagem                      | Pré-visualização para redes sociais        |
| `/api/contributions/[username]` | Route Handler `GET`         | JSON da grade                              |
| `/sobre`                        | Página                      | Privacidade, créditos, aviso de marca      |

### Parâmetros da URL

| Param              | Valores                                    | Padrão     |
| ------------------ | ------------------------------------------ | ---------- |
| `m` (modo)         | `roll`, `day`, `drums`                     | `roll`     |
| `s` (escala)       | ids da seção 7                             | `pentMaj`  |
| `k` (tom)          | 0–11                                       | `0`        |
| `o` (registro)     | 2, 3, 4                                    | `3`        |
| `t` (timbre)       | `marimba`, `bell`, `synth`, `chip`, `soft` | `marimba`  |
| `b` (andamento)    | 60–200                                     | `120`      |
| `r` (reverb)       | 0–100                                      | `25`       |
| `y` (ano, pós-MVP) | ano com 4 dígitos                          | último ano |

Valide tudo com zod e use o valor padrão para qualquer parâmetro inválido: uma página nunca devolve erro 400 por causa da query string. O `username` passa sempre pelo `usernameSchema`.

### Route Handler

```
GET /api/contributions/{username}?y=2025
200 → Grid (JSON)
404 → { "error": "not_found" }
429 → { "error": "rate_limited", "retryAfter": 60 }
502 → { "error": "upstream_unavailable" }
Cabeçalho: Cache-Control: public, s-maxage=3600, stale-while-revalidate=86400
```

### Imagem de pré-visualização

`opengraph-image.tsx` usa `ImageResponse` de `next/og` (1200×630, tema escuro para ler bem em qualquer rede). Desenha a grade, o nome de usuário e o título do projeto, reaproveitando o `fetchGrid`. `generateMetadata` define título e descrição com o nome de usuário.

---

## 11. Interface e experiência

**Landing (`/`).** Título, frase de apoio, campo de usuário com botão "Ouvir meu ano", e um exemplo simulado que toca ao primeiro clique. Link discreto para `/sobre`.

**Player (`/u/[username]`).**

1. Cabeçalho com avatar, nome e total de contribuições do ano.
2. Grade (canvas) com cursor.
3. Transporte: Tocar/Parar, Repetir, status ("Semana 12 de 53 · 17 mar 2026 · 4 de 7 dias acesos") e pincel.
4. Modo de leitura (controle segmentado) com uma frase explicando cada modo.
5. Controles de som: escala, tom, registro, timbre, andamento, reverb e volume. No modo bateria, os que não se aplicam ficam desabilitados e esmaecidos.
6. Menu Compartilhar: copiar link e baixar MIDI.

**Componentes shadcn/ui:** `Button`, `Select`, `Slider`, `ToggleGroup`, `Switch`, `Tooltip`, `Dialog`, `Sonner`, `Card`, `Badge`.

**Design.**

- Cores como tokens CSS (`:root`, `prefers-color-scheme: dark` e `[data-theme="dark"]`), nunca cores literais nos componentes.
- Intensidades da grade em tons de verde com bom contraste nos dois temas; cursor em laranja no claro e âmbar no escuro.
- Respeitar `prefers-reduced-motion`.

**Acessibilidade.** Tudo utilizável por teclado, com foco visível; Espaço alterna tocar/parar quando o foco está no corpo da página; controles com `<label>` e `aria-*`; contraste mínimo AA; áudio nunca toca sozinho.

**Textos.** Escritos do ponto de vista de quem usa: "Ouvir meu ano", "Zerar grade", "Copiar link", "Baixar MIDI". Erros dizem o que houve e o que fazer ("Não encontramos esse usuário. Confira a grafia e tente de novo.").

---

## 12. Qualidade e testes

| Nível         | Ferramenta               | O que cobre                                                     |
| ------------- | ------------------------ | --------------------------------------------------------------- |
| Unidade       | Vitest                   | `lib/music`, `toGrid`, `usernameSchema`, `config`, datas        |
| Componente    | Vitest + Testing Library | Controles, hit-test do `GridCanvas`, `UserForm`                 |
| Ponta a ponta | Playwright               | Fluxos principais com a API do GitHub simulada                  |
| Manual        | Aparelhos reais          | iOS Safari, Android Chrome, Chrome, Firefox e Safari no desktop |

**Testes de unidade essenciais.**

- `buildSequence` com uma grade pequena e fixa para cada modo, comparando com a saída esperada.
- Altura: Dó3 = MIDI 48; o grau 5 da pentatônica fica uma oitava acima do grau 0.
- Normalização de volume: 7 notas simultâneas não passam do teto.
- Dia sem commit gera passo sem eventos, mas ocupa tempo no modo dia a dia.
- `toGrid`: conversão de `contributionLevel`, `null` nas células futuras, domingo como linha 0.
- Datas: `"2026-03-04"` nunca "volta um dia" (rode também com `TZ=America/Sao_Paulo`).

**Ponta a ponta.**

- Landing → digitar usuário → player carrega com a grade.
- Tocar muda o botão para "Parar" e o cursor avança (o áudio em si é simulado).
- Trocar o modo muda os rótulos da esquerda e a URL.
- Usuário inexistente mostra a página amigável.
- Link com parâmetros inválidos abre com os valores padrão.

**CI (GitHub Actions).** Em cada PR: instalar com pnpm, `lint`, `format:check`, `typecheck`, `test`, `build` e `e2e`. O merge é bloqueado se algo falhar.

---

## 13. Segurança e privacidade

- **Token só no servidor**, com `import "server-only"` no módulo que o usa e nunca com prefixo `NEXT_PUBLIC_`. Rotacione se vazar.
- **Limite de uso por IP** nas rotas que consultam o GitHub (por exemplo, 30 por minuto) com Upstash Ratelimit. Sem isso, qualquer pessoa pode esgotar o limite horário do token.
- **Validação de entrada** com zod em nome de usuário e parâmetros.
- **Cabeçalhos de segurança** em `next.config.ts`: `Content-Security-Policy`, `X-Content-Type-Options` e `Referrer-Policy`. Comece em modo `Report-Only`, e libere o que o Tone.js exigir (por exemplo, `worker-src blob:`).
- **Atualizações:** o Next.js publica releases de segurança todo mês, às vezes fora do calendário. Use Renovate ou Dependabot e trate os PRs do Next como prioridade.
- **Privacidade:** só dados públicos, nada em banco, cache que expira em horas. Declare isso em `/sobre`. Não usar analytics.
- **Marca e termos:** o projeto não é afiliado ao GitHub: não use o logotipo nem sugira endosso, e cite a fonte dos dados em `/sobre`. Use só a API oficial, respeite os limites e não armazene os dados além do cache.

---

## 14. Deploy e operação

### Variáveis de ambiente (`.env.example`)

| Variável                   | Uso                                                  | Obrigatória |
| -------------------------- | ---------------------------------------------------- | ----------- |
| `GITHUB_TOKEN`             | Token clássico sem escopos, só servidor              | Sim         |
| `NEXT_PUBLIC_SITE_URL`     | URL pública, usada em links absolutos e na imagem OG | Sim         |
| `UPSTASH_REDIS_REST_URL`   | Redis do limite de uso                               | Em produção |
| `UPSTASH_REDIS_REST_TOKEN` | Redis do limite de uso                               | Em produção |

Sem as variáveis do Upstash, o limite fica desligado em desenvolvimento e registra um aviso.

### Hospedagem

- **Vercel**, com variáveis definidas em Preview e Production, deploy de preview por PR e produção a partir da `main`.
- O plano **Hobby** (gratuito) inclui, por mês, 1.000.000 de invocações de função, 100 GB de transferência rápida e 4 horas de CPU ativa. Ao passar de um limite, o recurso fica bloqueado por até 30 dias.
- O Hobby é voltado a **uso pessoal e não comercial**. Se houver anúncios, patrocínio ou cobrança, ou se o uso crescer, use o plano Pro.

### Observabilidade

- Speed Insights; Sentry é opcional.
- No servidor, registre sem dados pessoais: nome de usuário consultado (minúsculas), `rateLimit.remaining` do GitHub, tempo de resposta e tipo de falha.
- Alerta quando `remaining` cair abaixo de 10% do limite.

### Metas de desempenho

| Métrica                               | Meta                                                   |
| ------------------------------------- | ------------------------------------------------------ |
| LCP da página do player               | menor que 2,5 s em 4G                                  |
| JavaScript inicial (antes do Tone.js) | menor que 150 KB gzip                                  |
| Tone.js                               | carregado só no primeiro Tocar                         |
| INP                                   | menor que 200 ms                                       |
| Reprodução                            | sem falhas audíveis por pelo menos 3 minutos contínuos |

---

## 15. Convenções

- **Branches e PRs:** `main` protegida; trabalho em `feat/…`, `fix/…`, `chore/…`; merge por PR com o CI verde.
- **Commits:** Conventional Commits em inglês, no imperativo, em minúsculas, com até 72 caracteres.
- **Código:** TypeScript `strict`; funções do núcleo musical sem efeitos colaterais; comentários explicam o porquê, não o quê.
- **Nomes:** componentes em `PascalCase.tsx`, módulos em `camelCase.ts`, pastas em minúsculas.
- **Pronto quando:** código revisado, testes novos ou atualizados, `lint`, `typecheck`, `test` e `build` verdes, acessibilidade verificada nas telas novas e documentação atualizada.

---

## 16. Critérios de aceite do MVP

1. Digitar um usuário público existente abre `/u/[username]` com a grade correta e o total de contribuições do ano.
2. Tocar reproduz a música completa nos três modos, com o cursor sincronizado ao som.
3. Trocar escala, tom, registro, timbre, andamento, reverb e volume muda o som durante a reprodução, sem estalos.
4. A URL reflete a configuração: abrir o link em outro navegador reproduz a mesma música.
5. Colar o link numa rede social mostra a imagem com a grade do usuário.
6. O MIDI baixado abre em um editor musical e soa como o que foi tocado.
7. Usuário inexistente, limite de uso e falha do GitHub mostram mensagens claras, sem tela quebrada.
8. Funciona em Chrome, Firefox e Safari no desktop e em iOS Safari e Android Chrome, nos temas claro e escuro.
9. Tudo é utilizável só com teclado, com contraste AA e sem áudio automático.
10. CI verde, nenhuma credencial exposta no cliente e limite de uso ativo.

---

## 17. Riscos e perguntas em aberto

| Item                   | Risco ou dúvida                                                  | Mitigação ou decisão                                            |
| ---------------------- | ---------------------------------------------------------------- | --------------------------------------------------------------- |
| Limite do GitHub       | Pico de uso esgota os 5.000 pontos por hora                      | Cache longo, limite por IP e, depois, GitHub App                |
| Token e escopos        | Tokens de granularidade fina podem não consultar outros usuários | Testar cedo; usar token clássico sem escopos no MVP             |
| Áudio em segundo plano | Falhas com a aba oculta                                          | Validar o relógio do Tone.js; avisar na interface se necessário |
| iOS                    | Interruptor de silêncio e políticas de áudio                     | Testar em aparelho real                                         |
| Segurança do Next      | Releases mensais de segurança                                    | Renovate e atualização semanal                                  |
| Contagem real          | O modo dia a dia usa só 5 níveis                                 | Usar `Day.count` por percentil depois do MVP                    |
| Privacidade            | Mostrar dados de terceiros sem consentimento                     | Só dados públicos; avaliar uma opção de "não listar meu perfil" |

---

## 18. Referências

- Next.js (estável 16.5, de 2/12/2026): https://nextjs.org/blog
- shadcn/ui com Tailwind v4 e React 19: https://ui.shadcn.com/docs/tailwind-v4
- Limites da API GraphQL do GitHub: https://docs.github.com/en/graphql/overview/rate-limits-and-query-limits-for-the-graphql-api
- Plano Hobby da Vercel: https://vercel.com/docs/plans/hobby
- Tone.js: https://github.com/Tonejs/Tone.js

Confirme as versões exatas das bibliotecas (Tone.js, nuqs, midi-writer-js, Vitest, Playwright) no momento da instalação, pois mudam com frequência.
