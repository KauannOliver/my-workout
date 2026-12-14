# My Workout

[Abra o aplicativo](https://k1-my-workout.vercel.app) para montar um plano próprio ou começar o programa de 12 semanas. O painel mostra a ficha seguinte, a frequência da semana e a sessão em aberto. Na preparação, abra **Prévia da ficha** para comparar o treino completo com o rápido.

## Dados e troca de endereço

Cada navegador mantém seus dados em IndexedDB por endereço. Para migrar, abra [o perfil antigo](https://meu-treino-12s.vercel.app/perfil) no navegador usado para treinar e escolha **Backup JSON**. No novo endereço, escolha **Restaurar backup** no cadastro ou use o Perfil. Confira a data e a quantidade de sessões antes de confirmar. A restauração substitui os registros locais do destino. Guarde o arquivo com cuidado, pois pode incluir medidas, notas e fotos.

As sessões já carregadas podem ser retomadas offline após a instalação do service worker. Mantenha uma cópia do backup antes de limpar os dados do site. As medidas de peso corporal são registradas em kg e podem ser exibidas em libras. As cargas de treino continuam em kg.

## Assistente da semana

Escolha um foco e toque em **Pedir dica à IA**. O servidor consulta o Groq usando a meta semanal, o número de sessões registradas, os dias restantes e o foco. Dados pessoais do perfil, fotos e anotações ficam fora da consulta. Sem conexão, configuração ou cota, há uma dica local. As sugestões ajudam a organizar a agenda. Procure orientação profissional para questões de saúde e prescrição de exercícios.

## Desenvolvimento

Use Node.js 24 e npm. Rode `npm ci` e `npm run dev`. Abra http://localhost:3000. A aplicação usa Next.js, React, Dexie, Tailwind, Zustand e Serwist.

- A configuração opcional está em [.env.example](.env.example). Use um arquivo local ignorado pelo Git.
- A IA em produção requer `GROQ_API_KEY`, `AI_KV_REST_API_URL`, `AI_KV_REST_API_TOKEN` e `AI_COOKIE_SECRET` no servidor. O Redis limita pedidos a cinco por minuto por identificador de rede. Se o Redis configurado estiver indisponível, a cota passa a três por rede e vinte no total por minuto em cada instância, sem coordenação entre instâncias. Em desenvolvimento sem Redis, use apenas em ambiente local.
- Push é opcional e usa as variáveis VAPID e Upstash separadas. O app não requer registro de conta.
- Verifique com `npm run typecheck`, `npm run lint`, `npm test` e `npm run build`. Instale o Chromium com `npx playwright install chromium`. Rode `npm run test:e2e` ou defina `PLAYWRIGHT_BASE_URL` para um servidor local com build de produção e service worker.
- O deploy automático por Git está desativado em vercel.json. Para publicar, use a CLI da Vercel no projeto vinculado após verificar o código.

[Especificação e evidências](docs/specs/README.md) · [Mudanças](CHANGELOG.md) · [Licença MIT](LICENSE)

Fontes Manrope e Anton via Fontsource. Fotos de campanha geradas para o projeto. Bibliotecas e fontes mantêm suas licenças.
