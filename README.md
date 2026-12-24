<p align="center">
  <img src="mobile/assets/logo.svg" alt="Logotipo do app: vitral em arco nas cores do ano litúrgico, com uma cruz no centro" width="112" />
</p>

# Diocese de Franca - App

<p align="center">
  <img src="mobile/screenshots/home_full.png?v=42" alt="Diocese de Franca Banner" width="100%" />
</p>

Aplicativo da Diocese de Franca com API REST em TypeScript (`backend/`) e app React Native / Expo com build web (`mobile/`).

> **Status:** backend com 140 testes Jest em 17 suítes (inclui integridade dos dados), E2E Playwright cobrindo os fluxos principais, build web publicado no GitHub Pages e APK Android automatizado.

## Funcionalidades

### Backend (API + scraper)
- Express 5 + TypeScript estrito, Helmet, CORS, compressão gzip e rate limit (120 req/min).
- Health check `/api/health` com `Cache-Control: no-store`, versão e status (`healthy`, `degraded`, `unhealthy`).
- Respostas padronizadas `{ success, count, data }` e erros com `{ error, message }`.
- Cache dos JSONs invalidado por `mtime` (`utils/fileStore.ts`), `Cache-Control` + `ETag`/304 nas listas e respostas sem cache para dados dependentes do relógio (`nextMass`).
- **Scraper** de https://www.diocesefranca.org.br/ (`pnpm scrape`) e sincronização das paróquias (`pnpm sync:diocese`):
  - **Notícias**: título, categoria, imagem, link e data extraída do carimbo da imagem (sem inventar data).
  - **Paróquias e foranias**: 45 paróquias com endereço, contatos, expediente da secretaria, atendimento do padre, redes sociais, capelas/comunidades e vínculo com as 5 foranias. Capelas e horários irregulares ficam em `churches.json`.
  - **Clero**: 103 sacerdotes e diáconos com função, vínculo com uma ou mais paróquias (`churchIds`), bio, foto e datas de nascimento/ordenação quando disponíveis no site. IDs de padres são preservados entre execuções (favoritos do app).
  - **Missas**: 277 horários semanais das matrizes (`masses.json`) + 186 horários de capelas derivados de `churches.json` (`/api/masses` totaliza 463).
  - **Geocodificação**: coordenadas por endereço via Nominatim com cache em `data/addressCoords.json` e fallback para o centro da cidade (`data/cityCoords.json`); coordenadas manuais (`manual: true`) são respeitadas.
  - **Escrita segura**: `writeIfSane` grava atomicamente (tmp + rename) e recusa resultado vazio ou encolhimento brusco; ajustes manuais ficam em `data/depara.json`.
- **Próxima missa**: calculada em `America/Sao_Paulo` (`utils/nextMass.ts`) e usada em `/api/churches/:id` e `/api/churches/nearby`.
- **Igrejas próximas** (`/api/churches/nearby`): ordena por distância (Haversine) e calcula a próxima missa de cada igreja.

### Mobile (Expo / React Native)
- UI **"Vitral Vivo"**: temas claro/escuro seguindo o sistema, cor de destaque conforme o tempo litúrgico, fontes Fraunces e Manrope.
- Navegação por abas (React Navigation 7): Home, Igrejas, Missas e Padres, com telas de detalhe.
- **Cache offline stale-while-revalidate** (`services/cache.ts` + `hooks/useResource.ts`): memória + AsyncStorage, revalidação em segundo plano, aviso de dados salvos sem rede e recalculo local da próxima missa.
- **Busca universal** (igrejas, padres, foranias e horários), filtros por forania e favoritos persistentes.
- **Perto de mim** com `expo-location` (permissão, timeout e mensagens por motivo de falha) e card da igreja mais próxima na Home.
- **Lembretes** com `expo-notifications` (Ângelus, leitura da Bíblia, missas, visita e confissão; na web usa `Notification` + timer).
- Pull-to-refresh, skeletons, toasts, estados vazios/erro acolhedores e compartilhamento nativo.
- Tela de Missas com relógio de Franca/SP (`dioceseClock`), faixa de dias, filtro por tipo, marcação de missa passada e próxima missa.

## Tecnologias

| Camada | Stack |
|--------|-------|
| Backend | TypeScript 6 (strict), Node.js 22/24, Express 5, Axios, Cheerio, html-entities, Jest 30 + ts-jest + Supertest |
| Mobile | TypeScript 7 (strict), Expo SDK 58, React Native 0.88, React 19, React Navigation 7, AsyncStorage, expo-notifications, expo-location, react-native-svg |
| Testes E2E | Playwright (build web via `expo export -p web`, servida por `serve` na porta 3001) |

## Estrutura do Projeto

```
diocese-franca-app/
├── backend/
│   ├── data/                     # JSONs versionados + depara.json + caches de coordenadas
│   ├── src/
│   │   ├── routes/               # churches.ts, priests.ts, masses.ts, news.ts
│   │   ├── middleware/           # cache.ts (Cache-Control), validation.ts
│   │   ├── utils/                # fileStore, catalog, catalogBuilder, nextMass, geo,
│   │   │                         # geocode, parsers (news/parish/mass/chapel), safeUrl, http...
│   │   ├── scripts/syncDiocese.ts
│   │   ├── index.ts              # app Express + servidor
│   │   └── scraper.ts            # scraper completo
│   ├── tests/                    # Jest (17 suítes, inclui fixtures HTML e integridade dos dados)
│   ├── Dockerfile
│   ├── tsconfig.json / tsconfig.test.json
│   └── package.json
├── mobile/
│   ├── src/
│   │   ├── components/           # ui, churches, home, masses, priests, search
│   │   ├── context/              # SearchContext, ToastContext
│   │   ├── hooks/                # useData, useResource, useReduceMotion
│   │   ├── navigation/           # abas, stacks e tipos de rota
│   │   ├── screens/              # Home, Churches, ChurchDetail, Masses, Priests, PriestDetail
│   │   ├── services/             # api, cache, connection, Favorites, Location, Reminder, permissions
│   │   ├── theme/                # tokens, tipografia e tempo litúrgico
│   │   └── utils/                # massTime, reminderTime, openExternalUrl
│   ├── e2e/                      # specs Playwright
│   ├── screenshots/              # prints gerados/atualizados pelos E2E
│   ├── app.json
│   └── package.json
├── .github/workflows/            # typecheck, validate, security, sast, comments-scan, docker, pages, android-apk
└── README.md / QUICK_START.md / AGENTS.md
```

## Requisitos

- Node.js 20+ (validado com Node 24) e [pnpm](https://pnpm.io/) 10 (`packageManager: pnpm@10.34.5`).
- Para E2E: Chromium do Playwright (`npx playwright install chromium`).
- Opcional: Docker para a imagem da API e JDK 17/Android SDK para build nativo local.

## Configuração

| Onde | Variável | Uso |
|------|----------|-----|
| `backend/.env.example` | `PORT` | Porta da API (padrão `3000`) |
| `backend/.env.example` | `NODE_ENV` | `development` detalha mensagens de erro; produção usa mensagem genérica |
| `backend/.env.example` | `TRUST_PROXY` | Configura `trust proxy` do Express atrás de proxy reverso (`true`, `false`, número ou expressão) |
| `backend/.env.example` | `DATA_MAX_AGE_DAYS` | Dias até o catálogo ser considerado `degraded` no health check (padrão `14`) |
| `mobile/.env.example` | `API_BASE_URL` | Documentada no exemplo, mas **não é lida pelo código** |

O backend lê as variáveis direto de `process.env` (não carrega `.env` sozinho); exporte no shell ou no ambiente do container.
No mobile, a URL da API está em `mobile/src/services/api.ts`: na web em `localhost`/`127.0.0.1` (dev/E2E) ou em `__DEV__` usa `http://localhost:3000`; caso contrário usa `https://diocese-franca.antonio-code.duckdns.org`. Para apontar um dispositivo físico para uma API local, ajuste a constante nesse arquivo.

## Instalação e Execução

### Backend

```bash
cd backend
pnpm install
pnpm build            # compila src/ -> dist/
pnpm start            # API em http://localhost:3000 (node dist/index.js)
# ou: pnpm dev        # tsx watch
pnpm scrape           # precisa de rede; atualiza backend/data/*.json
pnpm sync:diocese     # precisa de rede; sincroniza paróquias/padres/missas
```

### Mobile

```bash
cd mobile
pnpm install
pnpm start            # Expo (QR code)
pnpm android          # build/run Android (expo run:android)
pnpm ios              # build/run iOS (expo run:ios, macOS)
pnpm web              # Expo web em desenvolvimento
```

## Testes

```bash
# Backend: 140 testes Jest em 17 suítes (typecheck + build também são gates de CI)
cd backend
pnpm typecheck
pnpm test
pnpm build

# Mobile: typecheck (gate de CI) e build web
cd ../mobile
pnpm typecheck
pnpm exec expo export -p web

# E2E Playwright (precisa da API em http://localhost:3000 com dados reais)
cd ../mobile
npx playwright test   # sobe `npx serve dist -p 3001` automaticamente
```

Os E2E regravam prints em `mobile/screenshots/` e esperam a API em `http://localhost:3000` (ou exibem estados vazios/offline).

## Lint

Não há linter configurado no repositório (nenhum script `lint` em `backend/` ou `mobile/`). Os gates são TypeScript strict, Jest e build.

## Build e deploy

- **Web (GitHub Pages):** `.github/workflows/pages.yml` roda `npx expo export -p web` em `mobile/` a cada push no `master` (ou manual) e publica `mobile/dist` em https://juninmd.github.io/diocese-franca-app/. O subcaminho vem de `experiments.baseUrl` (`/diocese-franca-app`) em `mobile/app.json`; `404.html` é cópia do `index.html` para fallback de SPA.
- **API (Docker):** `backend/Dockerfile` gera a imagem de produção (build multi-stage, usuário `node`, healthcheck em `/api/health`). `.github/workflows/docker.yml` publica `ghcr.io/juninmd/diocese-franca-api` apenas em push no `master`; os manifestos de deploy ficam em `juninmd/app-charts/diocese-franca` (ArgoCD).
- **Android APK:** `.github/workflows/android-apk.yml` roda `expo prebuild` + `gradlew assembleRelease` e publica o link fixo `releases/download/apk-latest/diocese-franca.apk` em push no `master` (ou dispatch no master). Em PRs o workflow apenas valida/compila e sobe o artefato.
- **Identificadores nativos (`mobile/app.json`):** nome `Diocese de Franca`, bundle/package `br.org.diocesefranca.app`, notificações com canal `lembretes`, permissões de localização/notificação e `userInterfaceStyle: "automatic"`.

## Gates de CI

| Workflow | Gatilho | O que checa |
|----------|---------|-------------|
| `typecheck.yml` | PR e push em `master` | Backend: `pnpm typecheck`, `pnpm test`, `pnpm build`. Mobile: `pnpm typecheck` |
| `validate.yml` | PR e push em `main`/`master` | Reusable `juninmd/base-actions/.github/workflows/reusable-validate.yml@main` |
| `security.yml` | push em `main`/`master` e manual | Reusable `reusable-security-scan.yml` (Gitleaks + TruffleHog; falso positivo de bundle antigo em `.gitleaksignore`) |
| `sast.yml` | push em `main`/`master` e manual | Reusable `reusable-sast.yml` (TruffleHog, Trivy, Semgrep, zizmor) |
| `comments-scan.yml` | comentários, issues e reviews de PR e manual | Reusable `reusable-comments-scan.yml` (segredos em comentários) |
| `docker.yml` | push/PR em `backend/**` e manual | Build (e push no master) da imagem da API |
| `pages.yml` | push em `mobile/**` no `master` e manual | Build web + deploy no GitHub Pages |
| `android-apk.yml` | push/PR em `mobile/**` e manual | Prebuild + APK release; publica link fixo só no master |
| `release-drafter.yml` | push em `master` e PR | Atualiza o rascunho de release |

## Endpoints da API

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/` | Raiz da API com links dos endpoints |
| GET | `/api/health` | Health check (`healthy`/`degraded`/`unhealthy`, versão, contagens e datas dos dados) |
| GET | `/api/churches` | Lista todas as igrejas |
| GET | `/api/churches/nearby?lat=&lng=` | Igrejas com coordenadas ordenadas por distância + próxima missa |
| GET | `/api/churches/:id` | Detalhes da igreja (missas, próxima missa, clero e pároco) |
| GET | `/api/priests` | Lista todos os padres com paróquia resumida |
| GET | `/api/priests/:id` | Detalhes de um padre (com paróquia completa) |
| GET | `/api/masses` | Missas das matrizes + capelas (`?chapels=false` só matrizes) |
| GET | `/api/masses/by-church/:churchId` | Missas da matriz de uma igreja |
| GET | `/api/masses/by-day/:day` | Missas por dia da semana (aceita acentos ou sem acento, ex.: `sabado`) |
| GET | `/api/news` | Notícias atualizadas da Diocese |

## Dados Atualizados

| Entidade | Quantidade |
|----------|------------|
| Paróquias | 45 |
| Foranias mapeadas | 5 |
| Padres / diáconos | 103 (69 com foto e biografia/datas oficiais) |
| Horários de missa (matrizes) | 277 |
| Horários de missa (capelas) | 186 (total servido em `/api/masses`: 463) |
| Capelas / comunidades | 147 |
| Paróquias com expediente da secretaria | 45 |
| Paróquias com atendimento do padre | 8 |
| Notícias em destaque | 5 |

## Screenshots

**Home**
![Home](mobile/screenshots/home_full.png?v=42)

**Notícias**
![Notícias](mobile/screenshots/news_section.png?v=42)

**Igrejas**
![Igrejas](mobile/screenshots/churches_full.png?v=42)

**Detalhes da Igreja**
![Detalhes da Igreja](mobile/screenshots/church_details_full.png?v=42)

**Padres**
![Padres](mobile/screenshots/priests_full.png?v=42)

**Missas**
![Missas](mobile/screenshots/masses_full.png?v=42)

**Missas (Capelas)**
![Missas com capelas](mobile/screenshots/masses_chapels.png?v=42)

**Modo offline (cache)**
![Offline](mobile/screenshots/offline_cache.png?v=42)

**Igreja mais próxima**
![Igreja Próxima](mobile/screenshots/churches_nearby.png?v=42)

**Igreja mais próxima (permissão negada)**
![Igreja Próxima Permissão Negada](mobile/screenshots/churches_nearby_denied.png?v=42)

**Estados vazios e lembrete**
![Missas vazias](mobile/screenshots/masses_empty.png?v=42)
![Igrejas vazias](mobile/screenshots/churches_empty.png?v=42)
![Padres vazios](mobile/screenshots/priests_empty.png?v=42)
![Lembrete de missa](mobile/screenshots/masses_lembrete.png?v=42)

**Homologação do scraper**
![Homologação Scraper](mobile/screenshots/scraper_enhanced_homologation.png?v=42)

## Licença

ISC
