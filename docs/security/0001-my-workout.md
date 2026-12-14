# Segurança — 0001
Revisão sequencial pelo Codex, referência ASVS L2. Parecer aprovado para o escopo verificado. Sem auditoria independente.

- A01/A05/A07. A rota pública não recebe credenciais do usuário. Lista fechada de campos e focos (AB-01, v5.0.0-2.2.1). A chave é lida no servidor.
- A02/A04/A06. Redis com identificador HMAC de rede e expiração, cinco pedidos por minuto (AB-02). Na produção, ausência de configuração impede a chamada. Redes compartilhadas podem dividir a cota.
- A03/A08. SEC-01, Alto, resolvido. Dependências de produção atualizadas e lockfile revisado. O navegador inspeciona formato, checksum e referências antes da confirmação de restauração (AB-04). O checksum não autentica a autoria. Usar somente backups próprios.
- A09/A10. O app não registra corpo nem resposta do provedor. Erros genéricos e tempo de espera limitado (AB-03, v5.0.0-16.5.1).
- Os testes negativos usam dados sintéticos e serviços simulados no ambiente local. Nenhum teste ofensivo em produção.
Risco residual de cota em falha do Redis. O limite por instância se reinicia em partidas a frio. A mitigação restringe a três por rede e vinte por instância por minuto. Os avisos de diagnóstico não contêm chave ou dados do usuário.
