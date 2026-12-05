# Homelab Deployment Playbook (`deploy.md`)

Complete step-by-step guide to deploying **Databases**, **Backends**, **Frontends**, and **File Sharing** on your personal HP laptop server (`homelab`).

---

## Your Server Quick Reference

| Item | Value |
|---|---|
| **Server Name / Tailscale Host** | `homelab` (`100.96.94.113`) |
| **SSH Login** | `ssh sagar@homelab` |
| **Coolify Dashboard (Private)** | `http://homelab:8000` |
| **FileBrowser Web UI (Private)** | `http://homelab:8081` |
| **Windows File Explorer Share** | `\\homelab` (`hdd_shared` & `usb_drives`) |
| **Public HR-Safe HTTPS URL** | `https://homelab.tail5972f6.ts.net` |
| **SSD (Websites / OS / Coolify)** | `/` (237 GB) |
| **500 GB HDD (Databases / Files)** | `/mnt/hdd_data` (458 GB) |
| **Future External USB Drives** | `/mnt/usb` (auto-mounted when plugged in) |

---

## 0. Starting & Stopping Your Server

- **Turn ON:** Press the physical power button on the old HP laptop once (~25 sec to boot; Wi-Fi, Tailscale, Coolify, and auto-start apps come online automatically).
- **Turn OFF (from New Laptop PowerShell):**
  ```powershell
  ssh -t sagar@homelab "sudo shutdown -h now"
  ```
- **Turn OFF (on Old Laptop):** Press the power button **once lightly** (never hold for 5 seconds), wait ~15 seconds until lights/fan stop, then switch off the charger if desired.

---

## 1. Deploy a Database (Stored on Your 500 GB HDD)

> Always store databases inside `/mnt/hdd_data/databases/<db-name>` so your 256 GB SSD stays fast.

1. Open **`http://homelab:8000`** → **Projects** → **My first project** → **production** → **`+ Add Resource`**.
2. Pick your database (**PostgreSQL**, **MySQL**, **MariaDB**, **MongoDB**, or **Redis**).
3. Go to the **`Storages`** tab on that database and update the host **Source Path**:
   - **PostgreSQL:** `/mnt/hdd_data/databases/<db-name>` *(Container path: `/var/lib/postgresql/data`)*
   - **MySQL / MariaDB:** `/mnt/hdd_data/databases/<db-name>` *(Container path: `/var/lib/mysql`)*
   - **MongoDB:** `/mnt/hdd_data/databases/<db-name>` *(Container path: `/data/db`)*
   - **Redis:** `/mnt/hdd_data/databases/<db-name>` *(Container path: `/data`)*
4. Go to **`General`**, review username/password/database name, and click **`Deploy`**.
5. **How to Connect:**
   - **From your Backend inside Coolify:** Copy the **Internal URL** from the database's General page (e.g. `postgres://user:pass@<container-id>:5432/db`). This stays 100% private inside Docker.
   - **From DBeaver / pgAdmin / Compass on your New Laptop:** Check **`Make it publicly available`** in Coolify, then connect using host **`100.96.94.113`** (or `homelab`) and the mapped port (e.g., `5432`). Never expose a database via `tailscale funnel`.

---

## 2. Deploy a Backend API (Node.js / Express / FastAPI / Django / Laravel / Go)

1. Push your backend code to GitHub (make sure it has a `package.json`, `requirements.txt`, `composer.json`, or `Dockerfile`, and listens on `0.0.0.0`, NOT `127.0.0.1`).
2. In Coolify → **Projects** → **My first project** → **production** → **`+ Add Resource`**.
3. Choose **Public Repository** (or **Private Repository** after connecting GitHub in **Integrations**).
4. **Build Pack:** Leave **`Nixpacks`** (auto-detects Node, Python, PHP, Go) or select **`Dockerfile`** if you wrote one.
5. **Ports:**
   - **Ports Exposes:** Enter the port your backend listens on (e.g. `5000` or `8000`).
   - **Ports Mappings:** Map it to a free host port, e.g. **`3002:5000`** *(format: `<host-port>:<container-port>`; avoid `8000` and `8081`)*.
6. **Environment Variables:** Add `DATABASE_URL` (using the DB's **Internal URL**), `JWT_SECRET`, `CORS_ORIGIN` (`https://homelab.tail5972f6.ts.net`), `PORT=5000`, etc.
7. **Resource Limits:** Set a Memory Limit (e.g. `512m` or `1g`) to protect your 8 GB RAM.
8. Click **`Deploy`** and test privately at **`http://homelab:3002`**.

---

## 3. Deploy a Frontend (React / Vite / Next.js / Static HTML)

### Step A: Configure API URL Before Building
- **If separate Frontend + Backend:** Set your frontend API URL env var to **`https://homelab.tail5972f6.ts.net:8443`** (for public HR access) or `http://homelab:3002` (for private testing only).
- **Important for React / Vite / Next.js:** Variables like `VITE_API_URL` or `NEXT_PUBLIC_API_URL` are baked in at **build time** — in Coolify **Environment Variables**, make sure **`Build Variable`** is checked for them!

### Step B: Add & Deploy in Coolify
1. **Projects** → **My first project** → **production** → **`+ Add Resource`** → select your GitHub repo.
2. **Build Pack:**
   - **Next.js / React / Vite:** Use **`Nixpacks`** (or **`Static`** if it's pure HTML/CSS/JS; for Vite SPA with Nixpacks/Static, enable **Is it a static site?** if you just want Nginx serving `dist/`, and set Publish Directory to `dist`).
3. **Ports:**
   - **Ports Exposes:** `3000` (Next.js/Node) or `80` (Static/Nginx).
   - **Ports Mappings:** e.g. **`3001:3000`** (or **`3001:80`** for static/Nginx).
4. **Resource Limits:** Set Memory Limit (e.g. `512m` for Next.js, `128m` for static).
5. Click **`Deploy`** and test privately at **`http://homelab:3001`**.

---

## 4. Make Your Project Live & HR-Safe (`https://`)

SSH into your server (`ssh sagar@homelab`) and expose **only** your frontend & backend (never Coolify `:8000`, FileBrowser `:8081`, or Databases):

### Case 1: Single Website / Full-Stack App (Port `3001`)
```bash
sudo tailscale funnel --bg http://localhost:3001
```
- **Share with HR:** **`https://homelab.tail5972f6.ts.net`**

### Case 2: Separate Frontend (`3001`) + Backend API (`3002`)
Tailscale Funnel supports HTTPS on ports `443`, `8443`, and `10000`:
```bash
# Frontend on standard HTTPS (443)
sudo tailscale funnel --bg --https=443 http://localhost:3001

# Backend API on HTTPS port 8443
sudo tailscale funnel --bg --https=8443 http://localhost:3002
```
- **Frontend URL (share with HR):** **`https://homelab.tail5972f6.ts.net`**
- **Backend URL (put in Frontend env + Backend CORS):** **`https://homelab.tail5972f6.ts.net:8443`**

### Manage or Turn Off Public Links
```bash
# Check what is currently public
sudo tailscale funnel status

# Turn off all public URLs immediately
sudo tailscale funnel reset
```

---

## 5. Useful Server Health Commands (`ssh sagar@homelab`)

```bash
df -h / /mnt/hdd_data   # Check SSD & 500 GB HDD space
free -h                 # Check 8 GB RAM usage
docker ps               # See all running containers
sudo tailscale status   # Check Tailscale connection
```
