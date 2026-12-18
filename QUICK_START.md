# Guia Rápido de Início

## Passo 1: Instalar pnpm

```bash
npm install -g pnpm
```

## Passo 2: Iniciar o Backend

```bash
cd backend
pnpm install
pnpm build
pnpm start
```

O servidor sobe em `http://localhost:3000` (`pnpm dev` usa `tsx watch` para desenvolvimento).
`PORT`, `NODE_ENV` e `TRUST_PROXY` podem ser exportados no shell; veja `backend/.env.example`.

## Passo 3: Instalar o Mobile

```bash
cd mobile
pnpm install
```

## Passo 4: Configurar a URL da API

A URL fica em `mobile/src/services/api.ts`:

- Web em `localhost`/`127.0.0.1` (dev/E2E) e `__DEV__`: `http://localhost:3000`
- Fora de desenvolvimento: `https://diocese-franca.antonio-code.duckdns.org`

Para usar uma API local em dispositivo físico ou emulador Android, ajuste `API_BASE_URL` nesse arquivo:

- Dispositivo físico: `http://SEU_IP_LOCAL:3000` (ex.: `http://192.168.1.100:3000`)
- Emulador Android: `http://10.0.2.2:3000`
- Emulador iOS / web local: `http://localhost:3000`

Dica para descobrir seu IP: `hostname -I` (Linux), `ipconfig` (Windows) ou `ifconfig` (macOS).
O `mobile/.env.example` documenta `API_BASE_URL`, mas o código ainda não lê esse arquivo.

## Passo 5: Executar o App

```bash
cd mobile
pnpm start      # Expo (use o app Expo Go para escanear o QR code)
pnpm android    # Android (expo run:android)
pnpm ios        # iOS (expo run:ios, apenas macOS)
pnpm web        # navegador
```

## Testes e validação

```bash
cd backend && pnpm typecheck && pnpm test && pnpm build
cd mobile && pnpm typecheck && pnpm exec expo export -p web
```

Para os testes E2E (com a API rodando em `http://localhost:3000`):

```bash
cd mobile
npx playwright install chromium
npx playwright test
```
