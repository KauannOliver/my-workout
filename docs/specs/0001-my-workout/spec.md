# Spec 0001 — My Workout
Status implementada. Escopo autorizado pelo pedido de modernização com autonomia criativa, Groq, Vercel e main. Detalhes de produto definidos na implementação pelo Codex.
## 1. Problema
A primeira visita exige cadastro longo. O painel dispersa o próximo treino e não há integração com Groq no repositório.
## 2. Objetivo
Simplificar a entrada, o planejamento semanal e a retomada com uma identidade esportiva responsiva.
## 3. Fora do escopo
Conta, sincronização de prontuários, diagnóstico e prescrição por IA.
## 4. Requisitos
- R1 Entrada em três passos com validação em português, navegação acessível, temas no app e restauração local de backup.
- R2 Painel com próxima ficha, progresso semanal, retomada e acesso direto a planos. Consultar exercícios antes de iniciar.
- R3 Assistente opcional para organizar a semana com Groq e alternativa local.
- R4 Preservar IndexedDB, treino offline e formatos de backup. Publicar a main em k1-my-workout.vercel.app mantendo a origem anterior.
## 5. Critérios de aceite
- CA1 Verificar entrada a 320, 768 e 1280 px e recarga após cadastro ou restauração.
- CA2 Preparar, salvar série, retomar e finalizar sessão parcial. Conferir meta.
- CA3 Verificar resposta da IA, controle de dados e falha sem conexão.
- CA4 Verificar versão remota, domínio e rotas após build.
## 6. Contrato (o que muda para quem consome)
POST /api/coach recebe JSON estrito com goal (1–7), completed (0–99), daysLeft (1–7), focus (week, habit ou time). Devolve message textual ou error genérico. Sem alteração no banco. Ver ADR 0001.
## 7. Segurança e privacidade
### 7.1 Classificação de segurança
Dados pessoais locais e integração externa. Sem mudança de autenticação, autorização ou pagamentos.
### 7.2 Requisitos de segurança e privacidade
Só enviar contagens e foco após clique informado. Limites, chave no servidor, sem armazenamento de mensagens.
### 7.3 Casos de abuso
AB-01 Cliente tenta incluir nome ou texto livre, rejeitar antes do envio.
AB-02 Cliente excede a cota, responder 429.
AB-03 Provedor falha ou retorna conteúdo inválido, não divulgar detalhes.
AB-04 Importação inválida, preservar banco e impedir substituição silenciosa.
## 8. Desempenho e memória
Chamada sob demanda com timeout. Imagem compactada local e importação sob demanda.
## 9. Operação e documentação
Atualizar exemplo de ambiente, README e changelog. Testar produção com dados sintéticos.
## 10. Riscos e perguntas em aberto
Cota externa e isolamento de armazenamento por origem. Oferecer modo local e migração por arquivo.
## 11. Histórico de decisões
14/12/2026 — Manter projeto Vercel para reaproveitar segredo sensível sem cópia.
14/12/2026 — R2 inclui corrigir a exibição em libras (valores armazenados em kg) e usar o dia local para iniciar o programa. Verificar por teste unitário e cadastro.
14/12/2026 — Redis inacessível na verificação externa. Para R3 e AB-02, manter o limite distribuído quando disponível e restringir a três pedidos por rede e vinte no total por minuto por instância durante indisponibilidade.
