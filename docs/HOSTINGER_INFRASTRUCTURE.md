# Feelinz Backend Migration — Hostinger Infrastructure & Production Deployment Guide

## 1. Executive Hosting Evaluation & Plan Selection

### 1.1 Why Shared / Cloud Hosting Cannot Run This Application

Hostinger offers Shared Web Hosting and Cloud Hosting (managed cPanel/hPanel environments). **Neither plan is suitable for the Feelinz backend** for the following architectural reasons:

- **Persistent Long-Running Processes:** NestJS applications require a persistent Node.js daemon running 24/7. Shared hosting runs Node.js through Passenger or CGI wrappers that terminate idling processes.
- **WebSocket / Real-Time Connections:** Feelinz chat requires persistent, long-lived TCP/WSS connections. Shared hosting has aggressive request timeout limits (typically 30–60 seconds) that drop WebSocket connections.
- **In-Memory Redis & Background Queues:** BullMQ background job processing, Socket.IO multi-process adapters, and rate limiters require a running Redis daemon (`redis-server`), which cannot be installed on shared hosting.
- **Scheduled Background Daemons:** Artisan/NestJS schedulers require sub-minute timers and continuous workers (`pm2` or `systemd`), which are restricted on shared platforms.

### 1.2 Recommended Plan: Hostinger KVM VPS

We recommend **Hostinger KVM VPS** running **Ubuntu 24.04 LTS (64-bit)**:

| Tier      | vCPU   | RAM   | NVMe SSD Storage | Bandwidth | Monthly Cost (Est.) | Suitability                                                                                                                                                                   |
| --------- | ------ | ----- | ---------------- | --------- | ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **KVM 2** | 2 vCPU | 8 GB  | 100 GB NVMe      | 8 TB      | ~$7 – $10 / mo      | **Recommended for Production Launch:** Comfortably runs NestJS (2 PM2 clusters), PostgreSQL, Redis, Soketi/WebSockets, and local media storage for up to 50,000 active users. |
| **KVM 4** | 4 vCPU | 16 GB | 200 GB NVMe      | 16 TB     | ~$13 – $18 / mo     | **Scale-up Option:** For high-volume concurrent chat and video/media processing.                                                                                              |

---

## 2. Infrastructure Breakdown & Service Mapping

| Infrastructure Requirement      | Target Solution                                       | Service Provider                     | Implementation Details                                                                                                                       |
| ------------------------------- | ----------------------------------------------------- | ------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------- |
| **Application Runtime**         | Node.js 20 LTS (Iron)                                 | Hostinger VPS                        | Managed via PM2 in cluster mode (2 worker processes).                                                                                        |
| **Reverse Proxy & Web Server**  | Nginx 1.24+                                           | Hostinger VPS                        | Terminates SSL, proxies API requests to Node port `3000`, proxies WebSockets to port `6001`, serves static `/storage/` media files directly. |
| **Database Engine**             | MongoDB 7.0 / 8.0 Community Edition                   | Hostinger VPS (Self-Hosted) or Atlas | Native package on Ubuntu bound to `127.0.0.1:27017`, auth enabled. High throughput document storage.                                         |
| **Cache, Pub/Sub & Queues**     | Redis 7                                               | Hostinger VPS (Self-Hosted)          | Native package on `127.0.0.1:6379`, password-protected. Powers BullMQ and Socket.IO adapters.                                                |
| **Real-Time WebSocket Server**  | Soketi (Pusher Protocol) / NestJS WSS                 | Hostinger VPS (Self-Hosted)          | Lightweight Node.js server managed via PM2 on port `6001`. Compatible with client's Laravel Echo.                                            |
| **Media & File Storage**        | Local NVMe SSD (`/var/www/feelinz-storage/`)          | Hostinger VPS                        | Fast local disk storage fronted by Nginx static cache.                                                                                       |
| **Transactional Email & SMTP**  | Hostinger Business Email / SMTP                       | Hostinger Email                      | `smtp.hostinger.com:465` (SSL). Configured in `@nestjs-modules/mailer`.                                                                      |
| **DNS & Domain Management**     | Hostinger DNS Zone Editor                             | Hostinger                            | Manages `api.feelinz.app`, A records, CNAME, SPF, DKIM, DMARC.                                                                               |
| **SSL / TLS Certificate**       | Let's Encrypt Wildcard / Certbot                      | Hostinger VPS                        | Free, automated renewal via systemd timer every 60 days.                                                                                     |
| **Backups & Disaster Recovery** | Hostinger Automated VPS Snapshots + Offsite S3/Rclone | Hostinger + Cloudflare R2            | Daily disk snapshot in Hostinger dashboard + automated nightly encrypted MongoDB dump (`mongodump`).                                         |
| **Firewall & Security**         | UFW + Hostinger Cloud Firewall                        | Hostinger VPS                        | Strict inbound rules: Only ports 22 (SSH), 80 (HTTP), 443 (HTTPS) exposed.                                                                   |

---

## 3. Practical Deployment Architecture

### 3.1 Network Topology & Port Mapping

```
[Public Internet]
       │
       ▼
[Hostinger Cloud Firewall] (Blocks all except 22, 80, 443)
       │
       ▼
[Hostinger KVM VPS: Ubuntu 24.04 LTS]
       │
       ├── Port 80 / 443: Nginx (SSL Termination via Let's Encrypt)
       │       │
       │       ├── location /api/ ───────► Proxy to 127.0.0.1:3000 (NestJS PM2 Cluster)
       │       ├── location /storage/ ───► Direct disk read: /var/www/feelinz-storage/
       │       └── location /app/ ───────► Proxy to 127.0.0.1:6001 (Soketi WebSockets)
       │
       ├── Internal Loopback (127.0.0.1):
       │       ├── 127.0.0.1:3000: NestJS Application (PM2 Node Cluster)
       │       ├── 127.0.0.1:6001: Soketi Real-Time WebSocket Server
       │       ├── 127.0.0.1:27017: MongoDB 7.0 / 8.0 Daemon
       │       └── 127.0.0.1:6379: Redis 7 In-Memory Server
```

---

## 4. Production Server Configuration Blueprints

### 4.1 Nginx Reverse Proxy Configuration (`/etc/nginx/sites-available/api.feelinz.app`)

```nginx
# Upstream clusters
upstream nestjs_upstream {
    server 127.0.0.1:3000;
    keepalive 64;
}

upstream websocket_upstream {
    server 127.0.0.1:6001;
    keepalive 64;
}

# Redirect HTTP to HTTPS
server {
    listen 80;
    listen [::]:80;
    server_name api.feelinz.app;
    return 301 https://$host$request_uri;
}

# HTTPS Server
server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name api.feelinz.app;

    # SSL Certificates (managed via Certbot)
    ssl_certificate /etc/letsencrypt/live/api.feelinz.app/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/api.feelinz.app/privkey.pem;
    include /etc/letsencrypt/options-ssl-nginx.conf;
    ssl_dhparam /etc/letsencrypt/ssl-dhparams.pem;

    # Security Headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains; preload" always;

    # Maximum payload size (for media and avatar uploads)
    client_max_body_size 15M;

    # Gzip Compression
    gzip on;
    gzip_vary on;
    gzip_proxied any;
    gzip_comp_level 6;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml text/javascript;

    # 1. API Reverse Proxy
    location / {
        proxy_pass http://nestjs_upstream;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;

        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }

    # 2. WebSockets (Soketi / Pusher protocol for real-time messaging)
    location /app/ {
        proxy_pass http://websocket_upstream;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "Upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;

        proxy_read_timeout 3600s;
        proxy_send_timeout 3600s;
    }

    # 3. Static Media Storage (Public uploads, photos, avatars)
    location /storage/ {
        alias /var/www/feelinz-storage/;
        access_log off;
        expires 30d;
        add_header Cache-Control "public, max-age=2592000, immutable";
        try_files $uri =404;
    }
}
```

---

### 4.2 PM2 Process Manager Configuration (`ecosystem.config.js`)

```javascript
module.exports = {
	apps: [
		{
			name: "feelinz-api",
			script: "dist/main.js",
			instances: "max", // Utilizes all available vCPU cores
			exec_mode: "cluster",
			autorestart: true,
			watch: false,
			max_memory_restart: "1G",
			env: {
				NODE_ENV: "production",
				PORT: 3000,
			},
			error_file: "/var/log/pm2/feelinz-api-error.log",
			out_file: "/var/log/pm2/feelinz-api-out.log",
			log_date_format: "YYYY-MM-DD HH:mm:ss Z",
		},
		{
			name: "feelinz-soketi",
			script: "npx",
			args: "soketi start --config=/var/www/feelinz-backend/soketi.json",
			instances: 1,
			exec_mode: "fork",
			autorestart: true,
			watch: false,
			max_memory_restart: "512M",
			env: {
				PORT: 6001,
			},
		},
	],
};
```

---

### 4.3 Email & SMTP Configuration via Hostinger Business Email

Hostinger provides custom domain mailboxes and transactional SMTP:

- **Host:** `smtp.hostinger.com`
- **Port:** `465` (SSL/TLS) or `587` (STARTTLS)
- **Encryption:** `SSL`
- **Username:** `hello@feelinz.app` (or `noreply@feelinz.app`)
- **Password:** `<SECURE_EMAIL_PASSWORD>`
- **From Name:** `"Feelinz"`

#### Email Deliverability & DNS Setup

To guarantee 99%+ inbox placement for OTPs and notifications, configure the following DNS records in Hostinger's DNS Zone Editor:

1. **SPF Record (TXT):**
   ```text
   v=spf1 include:_spf.mail.hostinger.com ~all
   ```
2. **DKIM Record (CNAME or TXT):** Provided in Hostinger Email control panel.
3. **DMARC Record (TXT):**
   ```text
   v=DMARC1; p=quarantine; rua=mailto:postmaster@feelinz.app; pct=100
   ```

#### Distinction: Mailbox Hosting vs. Transactional Sending

- **Hostinger Mailbox:** Used by human administrators to read and reply to incoming support queries (`support@feelinz.app`).
- **SMTP Gateway:** Hostinger allows up to 500 emails/day on starter email and up to 10,000 emails/day on Business Email plans. For initial relaunch, Hostinger Business Email is ideal. If volume exceeds 10,000 emails/day, the architecture cleanly switches to an SMTP relay (e.g. Postmark or Resend) by simply changing the `.env` SMTP variables without modifying any NestJS code.

---

## 5. Security Hardening & Firewall Strategy

1. **UFW (Uncomplicated Firewall) Configuration:**
   ```bash
   sudo ufw default deny incoming
   sudo ufw default allow outgoing
   sudo ufw allow 22/tcp    # SSH
   sudo ufw allow 80/tcp    # HTTP (Let's Encrypt challenge & redirect)
   sudo ufw allow 443/tcp   # HTTPS & WSS
   sudo ufw enable
   ```
2. **SSH Hardening:**
   - Disable password-based login in `/etc/ssh/sshd_config`: `PasswordAuthentication no`.
   - Require ED25519 or RSA-4096 SSH public keys.
   - Disable root remote login: `PermitRootLogin no`.
3. **Fail2ban:**
   - Install `fail2ban` to monitor SSH and Nginx access logs, automatically banning IPs with excessive failed attempts.

---

## 6. Backups, Retention & Disaster Recovery

1. **Hostinger Automated Snapshots:**
   - Hostinger VPS includes daily snapshot capability. Keeps 1–3 rolling full-system snapshots.
2. **Automated Database Logical Backup Script (`/usr/local/bin/backup-feelinz-db.sh`):**

   ```bash
   #!/bin/bash
   BACKUP_DIR="/var/backups/feelinz-db"
   TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
   mkdir -p $BACKUP_DIR

   # Dump MongoDB and compress
   mongodump --uri="mongodb://feelinz_user:<DB_PASSWORD>@127.0.0.1:27017/feelinz_production?authSource=admin" --archive="$BACKUP_DIR/feelinz_$TIMESTAMP.gz" --gzip

   # Keep only last 14 days locally
   find $BACKUP_DIR -name "*.gz" -mtime +14 -delete
   ```

   Scheduled via `crontab -e`:

   ```text
   0 2 * * * /usr/local/bin/backup-feelinz-db.sh > /dev/null 2>&1
   ```

3. **Disaster Recovery Target:**
   - **RTO (Recovery Time Objective):** < 30 minutes (restore from Hostinger snapshot or clean VPS reinstall via automated setup script).
   - **RPO (Recovery Point Objective):** < 24 hours (nightly automated dump) or < 1 hour with WAL archiving.
