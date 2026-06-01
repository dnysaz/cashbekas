# 🚀 Instalasi CashBekas di VPS

> Panduan lengkap — dari VPS kosong sampai website jalan.
> **Estimasi waktu:** 15–30 menit (tergantung koneksi).

---

## 📋 Daftar Isi

1. [Persyaratan Server](#1-persyaratan-server)
2. [Akses VPS](#2-akses-vps)
3. [Install Dependencies](#3-install-dependencies)
4. [Clone Project](#4-clone-project)
5. [Konfigurasi Environment](#5-konfigurasi-environment)
6. [Setup Database](#6-setup-database)
7. [Build Frontend](#7-build-frontend)
8. [Setup Web Server (Nginx)](#8-setup-web-server-nginx)
9. [Setup Queue Worker (Supervisor)](#9-setup-queue-worker-supervisor)
10. [Setup Cron Job](#10-setup-cron-job)
11. [Final Check](#11-final-check)
12. [Perintah Berguna](#12-perintah-berguna)

---

## 1. Persyaratan Server

| Requirement | Minimal | Rekomendasi |
|---|---|---|
| **OS** | Ubuntu 22.04 / Debian 12 | Ubuntu 24.04 |
| **RAM** | 1 GB | 2 GB |
| **CPU** | 1 Core | 2 Core |
| **Storage** | 10 GB | 20 GB |
| **PHP** | 8.3 | 8.3+ |
| **Database** | SQLite (bawaan) | MySQL 8+ (opsional) |
| **Node.js** | 20 LTS | 22 LTS |
| **Composer** | 2.x | 2.x |
| **Web Server** | Nginx | Nginx |
| **Domain** | ✅ Harus sudah pointing ke IP VPS | |

> **Provider rekomendasi:** DigitalOcean $6, NeoVPS, atau VPS lokal Indonesia.

---

## 2. Akses VPS

```bash
# SSH ke VPS
ssh root@IP_VPS_ANDA

# Update sistem
apt update && apt upgrade -y

# Set timezone ke Indonesia
timedatectl set-timezone Asia/Jakarta
```

---

## 3. Install Dependencies

Jalankan semua perintah di bawah ini **satu kali**:

```bash
# ── PHP 8.3 + extensions ──
apt install -y php8.3 php8.3-cli php8.3-fpm php8.3-mbstring \
  php8.3-xml php8.3-curl php8.3-gd php8.3-sqlite3 \
  php8.3-mysql php8.3-zip php8.3-bcmath php8.3-intl

# ── Nginx ──
apt install -y nginx

# ── Composer ──
apt install -y composer

# ── Node.js 22 LTS ──
curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
apt install -y nodejs

# ── Supervisor (untuk queue worker) ──
apt install -y supervisor

# ── Git ──
apt install -y git

# ── Cek versi ──
php -v
composer --version
node -v
npm -v
nginx -v
supervisord --version
```

---

## 4. Clone Project

```bash
# Masuk ke folder web
cd /var/www

# Clone repository
git clone https://github.com/USERNAME/cashbekas.com.git
cd cashbekas.com

# Set permission
chown -R www-data:www-data storage bootstrap/cache
chmod -R 775 storage bootstrap/cache
```

---

## 5. Konfigurasi Environment

```bash
# Copy .env.example → .env
cp .env.example .env
nano .env
```

### Isi `.env` untuk Production:

```env
APP_NAME=CashBekas
APP_ENV=production
APP_DEBUG=false
APP_URL=https://cashbekas.com          # Ganti dengan domain kamu

# Database (pakai SQLite untuk awal)
DB_CONNECTION=sqlite

# Untuk MySQL, uncomment dan isi:
# DB_CONNECTION=mysql
# DB_HOST=127.0.0.1
# DB_PORT=3306
# DB_DATABASE=cashbekas
# DB_USERNAME=cashbekas
# DB_PASSWORD=password_kuat

# Queue (wajib database)
QUEUE_CONNECTION=database

# Session & Cache
SESSION_DRIVER=database
SESSION_DOMAIN=.cashbekas.com          # Ganti dengan domain kamu
CACHE_STORE=database

# File storage (local dulu)
FILESYSTEM_DISK=local
```

Setelah selesai:

```bash
# Generate APP_KEY
php artisan key:generate --force
```

---

## 6. Setup Database

### Opsi A: SQLite (Mudah, untuk awal)

```bash
# Buat file database
touch database/database.sqlite
chown www-data:www-data database/database.sqlite

# Jalankan migration + seeder
php artisan migrate --force
php artisan db:seed --force
```

### Opsi B: MySQL (Untuk skala besar)

```bash
# Install MySQL
apt install -y mysql-server
mysql_secure_installation

# Buat database & user
mysql -u root -p
```

```sql
CREATE DATABASE cashbekas CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'cashbekas'@'localhost' IDENTIFIED BY 'password_kuat';
GRANT ALL ON cashbekas.* TO 'cashbekas'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

```bash
# Jalankan migration
php artisan migrate --force
php artisan db:seed --force
```

---

## 7. Build Frontend

```bash
# Install PHP dependencies
composer install --no-dev --optimize-autoloader

# Install JS dependencies
npm install

# Build frontend (TypeScript + Vite)
npm run build

# Buat symlink storage
php artisan storage:link

# Cache config & routes (biar cepat)
php artisan config:cache
php artisan route:cache
```

---

## 8. Setup Web Server (Nginx)

Buat file konfigurasi:

```bash
nano /etc/nginx/sites-available/cashbekas
```

### Isi konfigurasi:

```nginx
server {
    listen 80;
    server_name cashbekas.com www.cashbekas.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name cashbekas.com www.cashbekas.com;

    root /var/www/cashbekas.com/public;
    index index.php;

    # ── SSL (pakai Certbot nanti) ──
    ssl_certificate /etc/letsencrypt/live/cashbekas.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/cashbekas.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;

    # ── Gzip ──
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml image/svg+xml;

    # ── Lokasi utama ──
    location / {
        try_files $uri $uri/ /index.php?$query_string;
    }

    # ── PHP ──
    location ~ \.php$ {
        include snippets/fastcgi-php.conf;
        fastcgi_pass unix:/var/run/php/php8.3-fpm.sock;
        fastcgi_param APP_ENV production;
        fastcgi_param APP_DEBUG false;
    }

    # ── Static files — cache lama ──
    location /build/ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    location /storage/ {
        expires 30d;
        add_header Cache-Control "public, immutable";
    }

    # ── Security headers ──
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;

    # ── Block akses ke file sensitif ──
    location ~ /\.(env|git|htaccess) {
        deny all;
    }
}
```

Aktifkan site:

```bash
ln -s /etc/nginx/sites-available/cashbekas /etc/nginx/sites-enabled/
nano /etc/nginx/nginx.conf
# Cari 'server_names_hash_bucket_size 64;' — uncomment kalau ada

# Test konfigurasi
nginx -t

# Restart Nginx
systemctl restart nginx
```

### Setup SSL (HTTPS) — pakai Certbot:

```bash
apt install -y certbot python3-certbot-nginx
certbot --nginx -d cashbekas.com -d www.cashbekas.com
```

> Certbot otomatis bikin SSL + renew otomatis.

---

## 9. Setup Queue Worker (Supervisor)

**Cara termudah — cukup jalankan script yang sudah disediakan:**

```bash
# Dari folder project
bash deploy/setup-queue-worker.sh
```

Script ini akan:
1. ✅ Cek / install Supervisor
2. ✅ Buat konfigurasi untuk 2 worker moderation + 1 worker default
3. ✅ Start semua worker
4. ✅ Set auto-restart & auto-start sejak boot

### Atau manual (kalau mau customize):

```bash
nano /etc/supervisor/conf.d/cashbekas-worker.conf
```

Isi:

```ini
[program:cashbekas-moderation]
process_name=%(program_name)s_%(process_num)02d
command=php /var/www/cashbekas.com/artisan queue:work --queue=moderation --sleep=3 --tries=3 --max-time=3600
autostart=true
autorestart=true
stopasgroup=true
killasgroup=true
user=www-data
numprocs=2
redirect_stderr=true
stdout_logfile=/var/www/cashbekas.com/storage/logs/queue-worker.log
stopwaitsecs=3600

[program:cashbekas-default]
process_name=%(program_name)s_%(process_num)02d
command=php /var/www/cashbekas.com/artisan queue:work --queue=default --sleep=3 --tries=3 --max-time=3600
autostart=true
autorestart=true
stopasgroup=true
killasgroup=true
user=www-data
numprocs=1
redirect_stderr=true
stdout_logfile=/var/www/cashbekas.com/storage/logs/queue-default-worker.log
stopwaitsecs=3600
```

```bash
# Load & start
sudo supervisorctl reread
sudo supervisorctl update
sudo supervisorctl start all
```

---

## 10. Setup Cron Job

Queue worker **bukan** cron job (dia jalan terus via Supervisor), tapi Laravel tetap butuh cron untuk **schedule tasks**.

```bash
# Buka crontab
crontab -e
```

Tambahkan baris ini:

```cron
* * * * * cd /var/www/cashbekas.com && php artisan schedule:run >> /dev/null 2>&1
```

---

## 11. Final Check

```bash
# Cek semua service
systemctl status nginx
systemctl status php8.3-fpm
supervisorctl status

# Cek log kalau ada error
tail -f /var/www/cashbekas.com/storage/logs/laravel.log

# Cek website dari browser
# Buka: https://cashbekas.com
```

### Checklist Verifikasi:

- [ ] ✅ Website bisa diakses via HTTPS
- [ ] ✅ Halaman Home tampil dengan benar
- [ ] ✅ Registrasi & Login berfungsi
- [ ] ✅ Queue worker jalan (`supervisorctl status`)
- [ ] ✅ Storage link (`php artisan storage:link` sudah jalan)
- [ ] ✅ SSL valid & auto-renew
- [ ] ✅ Cron job terdaftar (`crontab -l`)

---

## 12. Perintah Berguna

### Queue Worker

```bash
sudo supervisorctl status                    # Cek status semua worker
sudo supervisorctl restart cashbekas-moderation:*  # Restart moderation worker
sudo supervisorctl restart cashbekas-default:*     # Restart default worker
sudo supervisorctl restart all               # Restart semua worker
sudo supervisorctl stop all                  # Stop semua worker
sudo supervisorctl start all                 # Start semua worker
tail -f storage/logs/queue-worker.log        # Lihat log worker realtime
```

### Nginx

```bash
nginx -t                                     # Test konfigurasi
systemctl reload nginx                       # Reload tanpa downtime
systemctl restart nginx                      # Restart
tail -f /var/log/nginx/error.log             # Lihat log error
```

### Laravel

```bash
php artisan optimize                         # Cache semua
php artisan config:clear                     # Hapus cache config
php artisan route:clear                      # Hapus cache route
php artisan migrate:fresh --seed             # Reset database + seed ulang
php artisan queue:monitor                    # Monitor antrian
```

### Deploy Update (setiap kali ada perubahan code)

```bash
cd /var/www/cashbekas.com
git pull origin main
composer install --no-dev --optimize-autoloader
npm install
npm run build
php artisan migrate --force
php artisan config:cache
php artisan route:cache
sudo supervisorctl restart all
```

---

## 🚀 TL;DR — Cheat Sheet Instalasi

Untuk yang sudah pernah setup VPS sebelumnya, cukup ini:

```bash
# 1. Update
apt update && apt upgrade -y

# 2. Install semua dependencies
apt install -y nginx php8.3 php8.3-fpm php8.3-mbstring php8.3-xml \
  php8.3-curl php8.3-gd php8.3-sqlite3 php8.3-zip php8.3-bcmath \
  composer supervisor git
curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
apt install -y nodejs

# 3. Clone project
cd /var/www && git clone https://github.com/USERNAME/cashbekas.com
cd cashbekas.com && chown -R www-data:www-data storage bootstrap/cache

# 4. Setup env & database
cp .env.example .env && nano .env           # Isi APP_URL & DB
php artisan key:generate --force
touch database/database.sqlite
chown www-data:www-data database/database.sqlite
php artisan migrate --seed --force

# 5. Build
composer install --no-dev --optimize-autoloader
npm install && npm run build
php artisan storage:link
php artisan config:cache && php artisan route:cache

# 6. Nginx — buat konfigurasi site
# (copy dari section 8 di atas)
nginx -t && systemctl restart nginx
certbot --nginx -d cashbekas.com -d www.cashbekas.com

# 7. Queue worker — sekali jalan
bash deploy/setup-queue-worker.sh

# 8. Cron
crontab -e
# Tambah: * * * * * cd /var/www/cashbekas.com && php artisan schedule:run >> /dev/null 2>&1
```

---

> **CashBekas** — Marketplace barang bekas Indonesia.
> Ada masalah? Cek log: `tail -f storage/logs/laravel.log`
