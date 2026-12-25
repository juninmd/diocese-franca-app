<p align="center">
  <img src="mobile/assets/logo.svg" alt="Logotipo do app: vitral em arco nas cores do ano litúrgico, com uma cruz no centro" width="112" />
</p>

# Diocese de Franca - App

<div align="center">

**Horários de missa, igrejas, padres e notícias da Diocese de Franca, no celular e no navegador.**<br/>
45 paróquias em 19 cidades e 463 horários de missa por semana, capelas incluídas. Funciona sem internet depois da primeira abertura.

[![Typecheck](https://img.shields.io/github/actions/workflow/status/juninmd/diocese-franca-app/typecheck.yml?branch=master&style=flat-square&label=testes)](https://github.com/juninmd/diocese-franca-app/actions/workflows/typecheck.yml)
[![Expo SDK 58](https://img.shields.io/badge/Expo-SDK_58-000020?style=flat-square&logo=expo)](mobile/package.json)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?style=flat-square&logo=typescript&logoColor=white)](mobile/tsconfig.json)

[**Abrir no navegador**](https://juninmd.github.io/diocese-franca-app/) · [**Baixar o APK**](https://github.com/juninmd/diocese-franca-app/releases/download/apk-latest/diocese-franca.apk) · [Rodar](#rodar) · [API](backend/README.md) · [Deploy](docs/deploy.md)

<img src=".github/assets/screenshots/home.png" alt="Três telas do app: Início com a igreja mais próxima, Missas de hoje em Franca e igrejas perto de mim com distância e próxima missa" width="860" />

</div>

## O app

<table>
  <tr>
    <td width="33%" valign="top"><img src=".github/assets/screenshots/missas.png" alt="Aba Missas filtrada por Franca, com as que já passaram recolhidas e a próxima destacada" /><br/><b>Missas</b><br/>Por dia, cidade e tipo. A lista de hoje começa pela próxima, no relógio de Franca.</td>
    <td width="33%" valign="top"><img src=".github/assets/screenshots/perto-de-mim.png" alt="Lista de igrejas ordenada por distância, com a próxima missa de cada uma" /><br/><b>Perto de mim</b><br/>Igrejas por distância, com quanto falta para a próxima missa.</td>
    <td width="33%" valign="top"><img src=".github/assets/screenshots/igreja.png" alt="Página da Sé Catedral com a próxima missa e os horários da semana" /><br/><b>Igreja</b><br/>Horários, capelas, secretaria, clero, contato e rota.</td>
  </tr>
  <tr>
    <td valign="top"><img src=".github/assets/screenshots/clero.png" alt="Aba do clero com o bispo em destaque e a lista de párocos" /><br/><b>Clero</b><br/>Bispo, padres e diáconos, com paróquia, biografia e contato.</td>
    <td valign="top"><img src=".github/assets/screenshots/busca.png" alt="Busca universal por graças mostrando a Paróquia Nossa Senhora das Graças" /><br/><b>Busca</b><br/>Um campo só para igreja, padre, forania e horário.</td>
    <td valign="top"><img src=".github/assets/screenshots/escuro.png" alt="Aba Missas no tema escuro" /><br/><b>Tema escuro</b><br/>Segue o sistema. A cor de destaque acompanha o tempo litúrgico.</td>
  </tr>
</table>

Também tem favoritos, lembretes (missa, Ângelus, leitura da Bíblia, confissão), notícias da diocese e compartilhamento.

## Como funciona

```mermaid
flowchart LR
  site["diocesefranca.org.br"] -->|pnpm scrape| scraper["backend/src/scraper.ts"]
  osm["Nominatim"] -->|coordenadas| scraper
  scraper -->|writeIfSane| data[("backend/data/*.json")]
  manual["depara.json<br/>ajustes manuais"] --> catalog
  data --> catalog["utils/catalog.ts"]
  catalog --> api["API Express<br/>/api/churches, masses, priests, news"]
  api --> cache["services/cache.ts<br/>memória + AsyncStorage"]
  cache --> app["App Expo<br/>Android, iOS e web"]
```

- **Os dados ficam no repositório.** O scraper lê o site da diocese e grava JSONs versionados; a API só serve esses arquivos.
- **Site fora do ar não apaga nada.** `writeIfSane` recusa uma coleta vazia ou muito menor que a anterior.
- **O app mostra o que tem e atualiza depois.** Sem rede, usa a cópia salva e recalcula a próxima missa no aparelho.

## Rodar

Precisa de Node.js 22 ou mais novo (o CI usa o 24) e pnpm 10.

```bash
# API, em um terminal
cd backend
pnpm install          # dependências pelo lockfile
pnpm dev              # API em http://localhost:3000, com recarga

# App, em outro terminal
cd mobile
pnpm install          # dependências pelo lockfile
pnpm web              # abre no navegador; pnpm start mostra o QR code
```

Para usar uma API local em um celular ou emulador, veja o [guia rápido](QUICK_START.md).

## Desenvolver

```bash
# em backend/
pnpm typecheck        # código e testes
pnpm test             # Jest, inclui a integridade dos JSONs
pnpm build            # compila para dist/
pnpm scrape           # precisa de rede; regrava backend/data/*.json

# em mobile/
pnpm typecheck                  # TypeScript
pnpm exec expo export -p web    # build web em dist/
npx playwright test             # E2E: precisa do build web e da API na porta 3000
```

| Variável | Onde | Para quê |
|---|---|---|
| `PORT` | API | Porta (padrão `3000`) |
| `NODE_ENV` | API | `development` mostra o detalhe dos erros |
| `TRUST_PROXY` | API | `trust proxy` do Express atrás de proxy reverso |
| `DATA_MAX_AGE_DAYS` | API | Dias até o health check marcar o catálogo como `degraded` (padrão `14`) |

A API não lê `.env` sozinha: exporte as variáveis no shell ou no container.

## Documentação

| Guia | Conteúdo |
|---|---|
| [backend/README.md](backend/README.md) | Endpoints, formato dos dados, scraper, cache, limites e privacidade |
| [mobile/README.md](mobile/README.md) | Telas, URL da API e testes E2E |
| [QUICK_START.md](QUICK_START.md) | Passo a passo com celular físico e emuladores |
| [docs/deploy.md](docs/deploy.md) | O que cada merge publica e os workflows |
| [AGENTS.md](AGENTS.md) | Regras e armadilhas para agentes de código |

## Limitações

- Os horários mudam só quando alguém roda o scraper e envia os JSONs. Não há coleta agendada; na dúvida, confirme com a paróquia.
- Horários irregulares ("1º domingo do mês") aparecem só na página da igreja, fora da aba Missas.
- `mobile/.env.example` ainda não é lido: a URL da API fica em `mobile/src/services/api.ts`.
- Na web, o lembrete só dispara com a aba aberta.

## Licença

ISC, conforme os `package.json`.
