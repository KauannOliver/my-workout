# Arquitetura
Next.js App Router com componentes cliente para IndexedDB (Dexie v2). O app mantém as rotas de treino, notificações e backup. A camada src/services/coach.ts compartilha o contrato Zod com src/app/api/coach/route.ts, que chama somente Redis e Groq. Sem migração. ASVS L2 orienta a revisão desta mudança, sem certificação de conformidade.
