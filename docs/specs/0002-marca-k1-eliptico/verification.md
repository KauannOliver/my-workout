# Verificação 0002 — Marca K1 e Elíptico

| Requisito | Evidência |
| --- | --- |
| R1, CA1 | Símbolo conferido a 320, 390 e 1280 px sem rolagem horizontal. Favicon, ícone Apple e três ícones do manifesto responderam HTTP 200 no build local. Ícone maskable com o símbolo dentro da área segura central. |
| R2, CA2 | Playwright salvou a preferência de cadastro e uma sessão parcial com Elíptico cronometrado. A modalidade e a duração reapareceram no histórico após recarga em Chromium móvel e desktop. |

Build, lint e tipos aprovados. 47 testes Vitest e 26 Playwright passaram. Os arquivos PNG da versão anterior seguem disponíveis para clientes com service worker antigo. Não foi usado aparelho físico.

## Reprodução da marca
A partir do PNG K1-Marinho-Light fornecido no ZIP, execute `node scripts/generate-k1-icons.mjs caminho-do-png` na raiz. O script usa Sharp para remover o fundo, adaptar o gradiente e gerar os derivados.

## Produção
R3 e CA3 concluídos. O commit 66e2c03 da main foi publicado no deploy 41pkxhTEQ7Gpm9Y1QKbnik5K44u9 da Vercel. Em k1-my-workout.vercel.app, o símbolo carregou a 320, 390 e 1280 px. Os cinco ícones novos retornaram HTTP 200. Elíptico foi salvo e reapareceu no histórico em testes de produção com Chromium móvel e desktop. A primeira tentativa móvel expirou na abertura do cadastro. Repetição isolada e nova execução com os dois navegadores passaram.

Veredito FECHA.
