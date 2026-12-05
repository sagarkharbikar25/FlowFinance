# Complete Learning Guide to Coolify (v4)

Coolify is an open-source, self-hostable Platform-as-a-Service (like your own private Vercel + Heroku + Render + Supabase dashboard) running directly on your **old HP laptop (`homelab`)** using **Docker**.

This guide explains **every concept, menu, and workflow** in Coolify so you can master self-hosting.

---

## 1. How Coolify Works Under the Hood

```
Your Browser (http://homelab:8000)
   │
   ▼
Coolify Control Panel (runs in Docker on homelab)
   │  (manages Docker over local SSH)
   ▼
Docker Engine on homelab
   ├── Your Frontend Containers (256 GB SSD)
   ├── Your Backend API Containers (256 GB SSD)
   ├── Your Database Containers (data saved on 500 GB HDD: /mnt/hdd_data/databases)
   └── FileBrowser Container (shares /mnt/hdd_data/shared + /mnt/usb)
```

### Resource Hierarchy
```
Team (Root Team)
 └── Project (e.g., "My first project" or "Portfolio")
      └── Environment (e.g., "production", "staging")
           ├── Applications (Websites, APIs, Full-stack apps)
           ├── Databases (PostgreSQL, MySQL, MariaDB, MongoDB, Redis)
           └── Services (Docker Compose stacks like FileBrowser, Nextcloud, N8N)
```

---

## 2. Main Sidebar Menus Explained

| Menu | What It Does | When You Use It |
|---|---|---|
| **Dashboard** | Overview of Projects and Servers (`localhost • Ready`). | Quick health check when logging in. |
| **Projects** | All your apps, databases, and services grouped by project & environment. | **Daily use:** Deploy, Start/Stop/Restart, view logs, edit env vars. |
| **Monitoring** | Live CPU, RAM, and disk graphs. | Check if your 8 GB RAM or CPU is getting busy. |
| **Terminal** | Browser-based terminal inside Coolify. | Run quick Linux commands without opening PowerShell. |
| **Servers** | Server connection, Docker cleanup, Proxy, Sentinel, Metrics, Security. | Free up unused Docker images, check server stats. |
| **Integrations** | Connect **GitHub** (GitHub App) or GitLab/Bitbucket. | Deploy **private GitHub repos** and enable **auto-deploy on `git push`**. |
| **Shared Variables** | Variables shared across a whole team, project, or environment. | Reuse common keys across multiple services. |
| **Team** | Manage team members and permissions (`Owner`, `Admin`, `Member`). | Only if you invite collaborators. |
| **Notifications** | Alerts via Discord, Telegram, Slack, Email, or Webhook. | Get notified if a deploy fails or disk fills up. |
| **Keys & Tokens** | SSH private keys (for private repos) and Coolify API tokens. | Custom deploy keys or CI/CD scripts. |
| **Tags** | Label and deploy groups of resources together. | Helpful once you host many projects. |
| **Settings** | Instance configuration, Coolify auto-updates, telemetry toggle. | Toggle off telemetry or update Coolify. |

---

## 3. Applications (Frontend & Backend) — Every Tab Explained

When you open an Application inside **Projects**, you'll see these tabs:

1. **General:**
   - **Build Pack:**
     - **Nixpacks:** Reads `package.json`, `requirements.txt`, `composer.json`, `go.mod` and automatically installs dependencies & builds your app.
     - **Dockerfile:** Uses your own `Dockerfile` when you want custom build steps or smaller images.
     - **Docker Compose:** Runs multi-container repos from `docker-compose.yml`.
     - **Static:** Serves pure HTML/CSS/JS or pre-built static bundles (`dist/` / `build/`) via Nginx (uses almost zero RAM!).
   - **Ports Exposes & Ports Mappings:**
     - `Ports Exposes`: The port your app listens on *inside* the container (`3000`, `5000`, `8000`, `80`).
     - `Ports Mappings`: `<host-port>:<container-port>` (e.g., `3001:3000`) so you can reach it at `http://homelab:3001` or expose it via `tailscale funnel`.
   - **Custom Commands:** Override Install, Build, or Start commands if needed.
2. **Environment Variables:**
   - Add secrets like `DATABASE_URL`, `JWT_SECRET`, `PORT`.
   - Check **`Build Variable`** for frontend build-time variables (`VITE_*`, `NEXT_PUBLIC_*`) that must exist during `npm run build`.
3. **Persistent Storage:**
   - Containers are wiped and recreated on every redeploy! Always mount a host folder (e.g. `/mnt/hdd_data/uploads:/app/uploads`) for uploaded files or SQLite databases.
4. **Resource Limits:**
   - Always set a **Memory Limit** (e.g., `512m` or `1g`) on an 8 GB server so one runaway app never freezes Ubuntu.
5. **Scheduled Tasks:**
   - Run recurring cron jobs inside the container (e.g., cleanup jobs, scheduled scripts).
6. **Deployments & Logs:**
   - Watch live build output, inspect runtime errors, and **Rollback** to an older commit if a new push breaks.
7. **Webhooks / Auto-Deploy:**
   - Once GitHub is connected under **Integrations**, every `git push` to your chosen branch automatically rebuilds and restarts your app.
8. **Preview Deployments:**
   - Auto-deploys Pull Requests on separate URLs (best kept **OFF** on an 8 GB homelab to save RAM).

---

## 4. Databases — Key Concepts

- **Start / Stop / Restart:** Pause any database when not working on it (0% CPU and 0% RAM used while stopped).
- **Storages:** Always point the host Source Path to `/mnt/hdd_data/databases/<db-name>` so data stays on your 500 GB HDD.
- **Internal vs External Connection:**
  - **Internal URL:** Container-to-container over Docker's private network (fastest & safest for your Backend).
  - **Public Port (`Make it publicly available`):** Lets DBeaver/pgAdmin on your new laptop connect via Tailscale (`100.96.94.113:<port>`).
- **Backups:** Coolify can run automatic scheduled database dumps (`pg_dump`, `mysqldump`, `mongodump`) so you never lose data.

---

## 5. Server Maintenance & Safety Checklist

Inside **Servers → `localhost`**:

1. **Docker Cleanup:** Old builds leave cached layers on your 256 GB SSD. Coolify runs scheduled cleanup automatically, or you can trigger it manually under **Docker Cleanup**.
2. **Privacy / Telemetry:** Open **Settings → General** to toggle off anonymous telemetry if you prefer.
3. **Coolify Updates:** Coolify checks for updates automatically and upgrades cleanly in ~1 minute without deleting your apps or databases.
4. **Critical Backup (`/data/coolify/source/.env`):** Keep a copy of `/data/coolify/source/.env` saved on your new laptop—it holds Coolify's encryption key (`APP_KEY`) used to decrypt your stored credentials.
5. **Clean Shutdown Rule:** Always shut down cleanly (`sudo shutdown -h now` or one light tap on the power button) before turning off the laptop's charger/power strip.
