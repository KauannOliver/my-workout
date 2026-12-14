# Plano 0001 — My Workout
## Modelo de ameaças
ASVS L2 como referência. Fronteiras entre navegador, servidor, Redis e Groq, e entre arquivo e IndexedDB.
- TM-01 T/I Alto AB-01 — campos externos, lista permitida e validação Zod (A05:2025, v5.0.0-2.2.1).
- TM-02 D Médio AB-02 — custo, limite por janela (A06:2025).
- TM-03 I Alto AB-03 — segredo, erros genéricos (A10:2025, v5.0.0-16.5.1).
- TM-04 T Alto AB-04 — banco local, validar arquivo e confirmar antes de transação (A08:2025, v5.0.0-2.2.1).
## Passos
- [x] **P1 — Atualizar dependências e integrar Groq** · cobre R3 · tamanho: médio
  - Agente: backend-dev
  - Pronto quando a rota passar nos testes de contrato e erro.
- [x] **P2 — Redesenhar entrada e navegação** · cobre R1, R4 · tamanho: médio
  - Agente: frontend-dev
  - Pronto quando o cadastro e a importação estiverem integrados sem migração do banco.
- [x] **P3 — Integrar painel, assistente e ficha** · cobre R2, R3 · tamanho: médio
  - Agente: frontend-dev
  - Pronto quando a interface compilar com dados reais e alternativa offline.
- [ ] **P4 — Verificar e publicar** · cobre R1, R2, R3, R4 · tamanho: médio
  - Agente: release-manager
  - Pronto quando testes, revisão, GitHub e domínio estiverem verificados.
## Ordem e dependências
P1 e P2 independentes. P3 usa ambas. P4 depende de P3 e dos serviços externos.
## Verificação final
Matriz em verification.md.
