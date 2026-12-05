# AI Coding Agent Guide — Personal Homelab Server (`homelab`)

> **Instructions for the AI Agent:** Read this file completely before helping the user build, configure, or deploy any project to their personal server. Always tailor commands, ports, paths, Dockerfiles, and deployment steps to the exact environment below.

---

## 1. User & Server Profile

- **User's Development Machine (New Laptop):** Windows 11, **PowerShell 5.1** (note: PowerShell 5.1 does **not** support `&&` command chaining — use `;` or separate lines for local Windows commands; Linux bash commands run inside `ssh sagar@homelab` support `&&`).
- **Budget Constraint:** Strictly **₹0 / Free** student setup unless the user explicitly asks for paid services.
- **Server Hardware (Old 2017 HP Laptop):**
  - CPU: Older 64-bit AMD processor (`x86_64`)
  - RAM: **8 GB total** (conserve memory!)
  - SSD (`/dev/sda`, ~238.5 GB `ext4`): `/` (Ubuntu OS, Docker, Coolify, Web Apps)
  - HDD (`/dev/sdb1`, ~465.8 GB `ext4`, UUID-mounted with `nofail`): **`/mnt/hdd_data`** (Databases & Shared Files)
  - Future External USB Drives: Auto-mounted under **`/mnt/usb/<label>`** via systemd/udev (`/usr/local/bin/usb-mount.sh`, `usb-mount@.service`, `/etc/udev/rules.d/99-usb-mount.rules`)
- **Server OS & Network:**
  - OS: **Ubuntu Server 26.04.1 LTS** (headless, no GUI)
  - Connectivity: **Wi-Fi (`wlp3s0`)** with Wi-Fi power saving disabled (`/etc/udev/rules.d/70-wifi-powersave.rules`) and lid-close sleep disabled (`/etc/systemd/logind.conf.d/99-lid.conf`).
  - Remote Access: **Tailscale** (`homelab` / `100.96.94.113`), SSH user `sagar` (`ssh -o ServerAliveInterval=30 sagar@homelab`).
  - Public HTTPS Domain (Free via Tailscale Funnel): **`https://homelab.tail5972f6.ts.net`** (supports HTTPS ports `443`, `8443`, `10000`).
- **Platform:** **Coolify v4.7.10** running on **`http://homelab:8000`** managing server `localhost`.

---

## 2. Hard Rules the Agent MUST Follow

### A. Storage Placement Rules
1. **Databases MUST go on the 500 GB HDD:** Whenever guiding database creation in Coolify (PostgreSQL, MySQL, MariaDB, MongoDB, Redis), always instruct the user to map the **Storages** host Source Path to **`/mnt/hdd_data/databases/<db-name>`**. Never store large database volumes on the `/` SSD.
2. **User uploads / large files:** Map persistent app upload volumes to `/mnt/hdd_data/shared/<app-name>` or `/mnt/hdd_data/<app-name>`.
3. **Do NOT modify `/etc/fstab`, `/dev/sda`, or `/dev/sdb`** unless explicitly debugging a disk issue.

### B. Reserved Ports (Do NOT Reuse!)
- **`22`**: OpenSSH
- **`80 / 443`**: Traefik / Tailscale Funnel
- **`139 / 445`**: Samba (`\\homelab` sharing `/mnt/hdd_data/shared` and `/mnt/usb`)
- **`8000`**: Coolify Dashboard (`http://homelab:8000`)
- **`8081`**: FileBrowser (`http://homelab:8081`)

Always suggest free host ports starting at **`3001`, `3002`, `3003`, ...** for user applications (format in Coolify Ports Mappings: `<host-port>:<container-port>`).

### C. Security & Exposure Rules
1. **NEVER** instruct the user to expose Coolify (`8000`), FileBrowser (`8081`), SSH (`22`), Samba, or any Database port via `tailscale funnel`. Those stay strictly private on Tailscale (`homelab`).
2. **Public / HR-safe sharing:** Only expose finished Frontend / Backend ports via `sudo tailscale funnel`:
   - Single full-stack app: `sudo tailscale funnel --bg http://localhost:3001` → `https://homelab.tail5972f6.ts.net`
   - Separate Frontend (`3001`) + Backend (`3002`):
     - `sudo tailscale funnel --bg --https=443 http://localhost:3001`
     - `sudo tailscale funnel --bg --https=8443 http://localhost:3002`
     - Remind the user to configure **CORS** on the backend for `https://homelab.tail5972f6.ts.net` and set the frontend API URL to `https://homelab.tail5972f6.ts.net:8443` (marked as **Build Variable** in Coolify for Vite/Next.js).
3. **Database Connections:** Backend apps inside Coolify should use the database's **Internal URL** over Docker networking—never hardcode credentials or expose DB ports unnecessarily.

### D. Hardware & Stability Rules (8 GB RAM + Old AMD CPU + Wi-Fi)
1. **Set Resource Limits:** Always advise setting a **Memory Limit** in Coolify (e.g., `128m` for static Nginx sites, `512m` for Node/Python/Next.js, `512m–1g` for databases) and keeping **Preview Deployments OFF**.
2. **Container Binding:** Ensure app servers bind to **`0.0.0.0`**, never `127.0.0.1`.
3. **Long SSH Commands:** Recommend `ssh -o ServerAliveInterval=30 sagar@homelab` (and `tmux` for long-running terminal operations) since the server runs over Wi-Fi.
4. **Power Management:** The server is started/stopped manually. Never tell the user to cut wall power while running—always instruct clean shutdown first (`ssh -t sagar@homelab "sudo shutdown -h now"` or one light tap on the power button, wait 15s for lights/fan to stop).

---

## 3. How to Help the User Deploy Any New Project

When the user says *"Help me deploy this project to my server"*, inspect their codebase first and give tailored answers for:
1. **Build Readiness:** Check `package.json` / `requirements.txt` / `Dockerfile` / start command / `0.0.0.0` host binding / healthcheck route.
2. **Database Setup (if needed):** Exact Coolify DB type, `/mnt/hdd_data/databases/<project-db>` path, and `DATABASE_URL` format.
3. **Environment Variables:** Exact list of runtime variables vs **Build Variables** (`VITE_*`, `NEXT_PUBLIC_*`).
4. **Coolify Configuration:** Build Pack (`Nixpacks` / `Dockerfile` / `Static`), `Ports Exposes`, `Ports Mappings` (next unused `300x` port), and Memory Limit.
5. **Public HTTPS Exposure (if requested):** Exact `tailscale funnel` command(s) and `CORS_ORIGIN` values.
