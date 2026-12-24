# Deploy e CI

O que cada merge na `master` publica e quais checagens rodam antes.

## O que é publicado

- **Web (GitHub Pages):** `.github/workflows/pages.yml` roda `npx expo export -p web` em `mobile/` a cada push no `master` (ou manual) e publica `mobile/dist` em https://juninmd.github.io/diocese-franca-app/. O subcaminho vem de `experiments.baseUrl` (`/diocese-franca-app`) em `mobile/app.json`; `404.html` é cópia do `index.html` para fallback de SPA.
- **API (Docker):** `backend/Dockerfile` gera a imagem de produção (build multi-stage, usuário `node`, healthcheck em `/api/health`). `.github/workflows/docker.yml` publica `ghcr.io/juninmd/diocese-franca-api` apenas em push no `master`; os manifestos de deploy ficam em `juninmd/app-charts/diocese-franca` (ArgoCD).
- **Android APK:** `.github/workflows/android-apk.yml` roda `expo prebuild` + `gradlew assembleRelease` e publica o link fixo `releases/download/apk-latest/diocese-franca.apk` em push no `master` (ou dispatch no master). Em PRs o workflow apenas valida/compila e sobe o artefato.
- **Identificadores nativos (`mobile/app.json`):** nome `Diocese de Franca`, bundle/package `br.org.diocesefranca.app`, notificações com canal `lembretes`, permissões de localização/notificação e `userInterfaceStyle: "automatic"`.

## Workflows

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
