# ADR 0001 — Assistência semanal no servidor
## Contexto
A spec 0001 exige Groq em um app que registra dados privados localmente.
## Decisão
Usar Route Handler com entrada fechada, limite compartilhado em Redis em produção e alternativa local no cliente.
## Alternativas consideradas
Chave no cliente expõe o segredo. Chat livre pode induzir envio de dados de saúde.
## Consequências
IA depende de conexão e cota. Sessões não dependem dela.
## Como saber se deu certo
Verificar AB-01 a AB-03 e uma consulta sintética no domínio publicado.
Ajuste em produção em 14/12/2026. Em falha do Redis configurado, usar cota efêmera mais restritiva. Ela não é compartilhada entre instâncias. Verificar AB-02 com falha simulada e virada de minuto.

Status aceito.
