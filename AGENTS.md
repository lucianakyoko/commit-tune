<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# Instruções do projeto

## Comandos

- `pnpm dev`: inicia o servidor Next.js de desenvolvimento.
- `pnpm lint`: executa o ESLint.
- `pnpm test`: executa a suíte unitária com Vitest.
- `pnpm e2e`: executa os testes end-to-end com Playwright.
- `pnpm build`: gera o build de produção.
- `pnpm typecheck`: verifica os tipos TypeScript sem emitir arquivos.
- `pnpm format:check`: confere a formatação com Prettier.

## Dependências entre módulos

- `src/lib/music`: TypeScript puro; não importa DOM, Web Audio, React ou Next.js.
- `src/lib/github`: pode importar Zod, `server-only` e tipos de `lib/music`; não importa React nem DOM.
- `src/lib/audio`: pode importar tipos de `lib/music` e Tone.js; não importa React nem Next.js.
- `src/lib/export`: pode importar `lib/music` e `midi-writer-js`; não importa React nem DOM.
- `src/components`: pode importar módulos de `lib/*`, exceto `lib/github`.
- `src/app` no servidor: pode importar `lib/github` e `lib/music`; não importa `lib/audio`.

## Convenções

- Mantenha TypeScript `strict` e não use `any` implícito.
- Mantenha as funções do núcleo musical sem efeitos colaterais.
- Nomeie componentes em `PascalCase.tsx`, módulos em `camelCase.ts` e pastas em minúsculas.
- Escreva comentários para explicar o motivo de uma decisão, não para repetir o código.
- Use Conventional Commits (`feat:`, `fix:`, `docs:`, `chore:`, `test:`).
- Antes de concluir mudanças, rode os testes relevantes, `pnpm lint` e `pnpm typecheck`.

## Limite entre cliente e servidor

Nunca chame o GitHub a partir do cliente. A busca de dados do GitHub, o cache, a validação de nomes de usuário, a geração de imagens OG e o limite de uso pertencem ao servidor. Marque módulos que lidam com credenciais ou chamadas ao GitHub com `import "server-only"`.
