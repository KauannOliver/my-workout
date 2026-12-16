# Spec 0002 — Marca K1 e Elíptico
Status implementada. O usuário confirmou a renovação da marca em todo o site com os layouts atuais.
## Objetivo
- R1 Aplicar o K1 do ZIP à marca do My Workout. Manter geometria, dobras, nome e layout. Adaptar a cor ao verde-lima da interface.
- R2 Incluir Elíptico no cadastro e no cardio da sessão. Persistir a modalidade pelo fluxo atual, com histórico e cronômetro.
- R3 Publicar na main e no projeto Vercel existente usando k1-my-workout.vercel.app.
## Aceite e contrato
CA1 Conferir encaixe, transparência e proporções em celular e desktop. Favicon, PWA e notificações usam K1.
CA2 Selecionar Elíptico no cadastro, registrar duração e verificar histórico após recarga.
CA3 Conferir build, testes e domínio de produção.
A modalidade usa a string Elíptico em campos existentes. Sem alteração de IndexedDB, API, permissões ou tratamento de dados. Assets locais com URLs novas. Fora do escopo o redesenho de telas ou protocolos de treino.
## Decisão
Usar a imagem original como fonte de pixels. Tratar fundo e cor repetivelmente. Manter os arquivos legados públicos para clientes PWA que ainda tenham o worker anterior ativo.
