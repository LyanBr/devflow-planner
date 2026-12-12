# DevFlow Planner

Organizador pessoal **mobile-first** e **PWA instalável** para conciliar **estudos**, **desenvolvimento de projetos (Unity/C# + Java/Spring)** e **afazeres da semana**, com sincronização automática em tempo real entre **computador e celular** via **Supabase**.

## Funcionalidades

- **Hoje (Foco Diário + Pomodoro):** mostra os blocos do dia, próximas tarefas do projeto em foco e timer (`25m Estudo`, `50m Projeto`, `10m Pausa`) que registra sessões nas métricas.
- **Agenda Semanal:** separa visualmente **Estudo**, **Projeto**, **Afazeres/Rotina** e **Respiro/Imprevistos**. Grade de 7 dias no desktop e seletor por toque no celular.
- **Kanban dos 6 Projetos:** roadmap alternado entre Unity/C# (`01`, `02`, `03`), Java/Spring Boot/PostgreSQL (`04`, `05`) e integração cliente-servidor (`06`).
- **Métricas & Streak:** gráfico dos últimos 7 dias, meta semanal ajustável e contagem de dias consecutivos ativos.
- **Modo Local + Nuvem em Tempo Real:** funciona offline com `localStorage` desde o primeiro acesso e sincroniza ao vivo entre PC e celular quando conectado ao Supabase.
- **PWA Instalável:** pode ser instalado na tela inicial do Android/iOS ou como app no desktop.

## Tecnologias

- **Front-end:** React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons
- **PWA:** `vite-plugin-pwa` (Service Worker + Manifest + cache offline)
- **Back-end / Sync:** Supabase (Auth + PostgreSQL + Row Level Security + Realtime)
- **Deploy:** GitHub Actions + GitHub Pages

---

## Como rodar localmente

```bash
npm install
npm run dev
```

---

## Como ativar a sincronização gratuita (PC <-> Celular) com Supabase

1. Crie uma conta e um novo projeto gratuito em [supabase.com](https://supabase.com).
2. No painel do Supabase, abra **SQL Editor**, cole o conteúdo de [`supabase/schema.sql`](supabase/schema.sql) e clique em **Run**.
3. Vá em **Project Settings > API** e copie:
   - `Project URL` (`VITE_SUPABASE_URL`)
   - `anon public` key (`VITE_SUPABASE_ANON_KEY`)
4. Para rodar local, crie um arquivo `.env` baseado no [`.env.example`](.env.example).

---

## Como publicar grátis no GitHub Pages

1. Crie um repositório no GitHub e envie este código para a branch `main`:
   ```bash
   git init
   git add .
   git commit -m "feat: initial DevFlow Planner PWA"
   git branch -M main
   git remote add origin https://github.com/SEU-USUARIO/devflow-planner.git
   git push -u origin main
   ```
2. No repositório do GitHub, vá em **Settings > Secrets and variables > Actions** e adicione os dois secrets:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
3. Em **Settings > Pages**, em **Build and deployment > Source**, selecione **GitHub Actions**.
4. A action [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) vai compilar e publicar automaticamente em `https://SEU-USUARIO.github.io/devflow-planner/`.
5. Abra esse link no celular (Chrome no Android / Safari no iOS) e toque em **"Adicionar à tela inicial"** / **"Instalar aplicativo"**.
