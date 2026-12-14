# Verificação 0001 — My Workout
## Requisito → teste → evidência

| Escopo | Como foi verificado | Resultado |
| --- | --- | --- |
| R1, CA1 | critical-flow.spec.ts, cadastro, validação, recarga e larguras 320, 768 e 1280 | Passou |
| R2, CA2 | Prévia de 6 e 4 exercícios, retomada, biset, sessão parcial e weight.test.ts | Passou |
| R3, CA3, AB-01 a AB-03 | coach.test.ts com provedor e Redis simulados e dica local sem internet no Playwright | Passou |
| R4, AB-04 | migration-v2.test.ts, backup.test.ts, exportação e recuperação em navegador novo, rejeição de JSON inválido e reabertura offline | Passou |

## Medições (spec seção 8)
Imagens WebP locais de 80.042 e 66.752 bytes. Chamada externa sob demanda, timeout de 8 segundos no provedor. Não há meta de latência global.

## Revisões
Revisão sequencial de [código](../../review/0001-my-workout.md) e [segurança](../../security/0001-my-workout.md). Axe no Chromium com regras WCAG A e AA selecionadas em cadastro, início, planos, evolução, histórico, perfil, preparação e sessão. Sem violações detectadas nos estados examinados. Não equivale a certificação manual.

## Falhas conhecidas na suíte (não causadas por esta spec)
Nenhuma no ambiente testado. Testes de navegador em Chromium com emulação móvel e desktop. Sem verificação em aparelho físico.

## Fechamento
P1–P4 concluídos. npm run typecheck, npm run lint e npm run build passaram. 47 testes Vitest e 24 testes Playwright aprovados no servidor local de produção. npm audit --omit=dev retornou zero alertas.
P4 — Publicação verificada. Aplicação a9f642b na main e nos dois domínios.

### Produção — R3, R4, CA3, CA4
- Aplicação a9f642b5992c848ce1074323e90cc5fb7ad0bbbd, deploy dpl_APMEbrAAhPwfMBoLW3VM3QtvgExD em READY com os dois domínios. A publicação anterior retornou 503 no assistente. A correção manteve cota em memória por instância na indisponibilidade do Redis. Regressão AB-02 aprovada.
- Em https://k1-my-workout.vercel.app, saúde e POST /api/coach retornaram HTTP 200. Em navegador isolado com largura de 390 px, cadastro sintético, sugestão visível e prévia de seis exercícios. Corpo enviado limitado a goal, completed, daysLeft e focus.
- Limitação operacional. Enquanto indisponível o Redis, a cota não é global. Reavaliar a conectividade antes de aumentar o tráfego.

Veredito FECHA.
