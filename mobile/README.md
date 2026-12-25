# Diocese Franca - Mobile App

App React Native / Expo da Diocese de Franca (SDK 58, TypeScript, React Navigation 7).

## Funcionalidades

- Home com notícias, números da diocese, próxima igreja e ações rápidas.
- Igrejas (busca, filtro por forania, favoritos, "perto de mim") e detalhes (missas, próxima missa, clero, redes sociais, capelas).
- Padres (filtros, favoritos) e detalhes (bio, datas, contato, paróquia).
- Missas com faixa de dias, filtro por tipo, próxima missa e lembretes locais.
- Cache offline stale-while-revalidate, tema claro/escuro e cor litúrgica.

## Configuração da API

A URL fica em `src/services/api.ts`:

- Web em `localhost`/`127.0.0.1` ou `__DEV__`: `http://localhost:3000`
- Produção: `https://diocese-franca.antonio-code.duckdns.org`

Para dispositivo físico/emulador com API local, ajuste `API_BASE_URL` nesse arquivo (`http://SEU_IP:3000` ou `http://10.0.2.2:3000` no emulador Android). O `.env.example` ainda não é lido pelo código.

## Executar

```bash
pnpm install
pnpm start      # Expo
pnpm android    # expo run:android
pnpm ios        # expo run:ios (macOS)
pnpm web        # expo start --web
pnpm typecheck
```

## E2E

Com a API em `http://localhost:3000`:

```bash
pnpm exec expo export -p web
npx playwright test
```

Os testes Playwright em `e2e/` sobem o build web na porta 3001 (`e2e/server.mjs`) e regravam os prints em `screenshots/`.

Veja o [README principal](../README.md) para arquitetura, backend e deploy.
