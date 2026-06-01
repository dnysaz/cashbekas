#!/bin/bash
# ============================================================
# Setup Queue Worker untuk CashBekas — otomatis, sekali jalan
# ============================================================
# Cara pakai:
#   1. Upload script ini ke VPS
#   2. chmod +x setup-queue-worker.sh
#   3. ./setup-queue-worker.sh
# ============================================================

set -e

# ── Warna ──
RED='\033[0;31m'
GREEN='\033[0;32m'
CYAN='\033[0;36m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${CYAN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${CYAN}  Setup Queue Worker — CashBekas${NC}"
echo -e "${CYAN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"

# ── Deteksi direktori project ──
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"

# Kalau di root project, PROJECT_DIR udah bener
# Tapi kalau user jalankan dari folder lain, minta konfirmasi
echo -e "\n${YELLOW}📁 Project directory:${NC} $PROJECT_DIR"
echo -e "${YELLOW}ℹ️  Pastikan ini direktori root Laravel (ada file 'artisan').${NC}"
read -p "$(echo -e ${YELLOW}"Lanjutkan? [Y/n]: "${NC})" -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]] && [[ ! -z $REPLY ]]; then
    echo -e "${RED}❌ Dibatalkan.${NC}"
    exit 1
fi

# ── Cek apakah ini project Laravel ──
if [ ! -f "$PROJECT_DIR/artisan" ]; then
    echo -e "${RED}❌ File 'artisan' tidak ditemukan di $PROJECT_DIR${NC}"
    echo -e "${RED}   Jalankan script ini dari dalam folder project.${NC}"
    exit 1
fi

# ── Cek / install Supervisor ──
echo -e "\n${CYAN}[1/4] Memeriksa Supervisor...${NC}"
if command -v supervisord &> /dev/null; then
    echo -e "${GREEN}✅ Supervisor sudah terinstall.${NC}"
elif command -v apt &> /dev/null; then
    echo -e "${YELLOW}📦 Menginstall Supervisor via apt...${NC}"
    sudo apt update -qq && sudo apt install -y -qq supervisor
    echo -e "${GREEN}✅ Supervisor berhasil diinstall.${NC}"
elif command -v yum &> /dev/null; then
    echo -e "${YELLOW}📦 Menginstall Supervisor via yum...${NC}"
    sudo yum install -y -q supervisor
    sudo systemctl enable supervisord
    sudo systemctl start supervisord
    echo -e "${GREEN}✅ Supervisor berhasil diinstall.${NC}"
else
    echo -e "${RED}❌ Tidak bisa mendeteksi package manager (apt/yum).${NC}"
    echo -e "${RED}   Install Supervisor manual: https://supervisord.org/installing.html${NC}"
    exit 1
fi

# ── Setup Supervisor Config ──
echo -e "\n${CYAN}[2/4] Membuat konfigurasi Supervisor...${NC}"

# Deteksi user PHP
PHP_USER="www-data"
if [ -f /etc/os-release ]; then
    . /etc/os-release
    if [[ "$ID" == "ubuntu" ]] || [[ "$ID" == "debian" ]]; then
        PHP_USER="www-data"
    elif [[ "$ID" == "centos" ]] || [[ "$ID" == "rhel" ]] || [[ "$ID" == "almalinux" ]] || [[ "$ID" == "rocky" ]]; then
        PHP_USER="apache"
    fi
fi

# Path PHP binary
PHP_BIN=$(command -v php || echo "/usr/bin/php")

# Buat folder log
LOG_DIR="$PROJECT_DIR/storage/logs"
mkdir -p "$LOG_DIR"

SUPERVISOR_CONF="/etc/supervisor/conf.d/cashbekas-worker.conf"

sudo tee "$SUPERVISOR_CONF" > /dev/null << SUPERVISOR
[program:cashbekas-moderation]
process_name=%(program_name)s_%(process_num)02d
command=$PHP_BIN $PROJECT_DIR/artisan queue:work --queue=moderation --sleep=3 --tries=3 --max-time=3600
autostart=true
autorestart=true
stopasgroup=true
killasgroup=true
user=$PHP_USER
numprocs=2
redirect_stderr=true
stdout_logfile=$LOG_DIR/queue-worker.log
stdout_logfile_maxbytes=10MB
stdout_logfile_backups=3
stopwaitsecs=3600

[program:cashbekas-default]
process_name=%(program_name)s_%(process_num)02d
command=$PHP_BIN $PROJECT_DIR/artisan queue:work --queue=default --sleep=3 --tries=3 --max-time=3600
autostart=true
autorestart=true
stopasgroup=true
killasgroup=true
user=$PHP_USER
numprocs=1
redirect_stderr=true
stdout_logfile=$LOG_DIR/queue-default-worker.log
stdout_logfile_maxbytes=10MB
stdout_logfile_backups=3
stopwaitsecs=3600
SUPERVISOR

echo -e "${GREEN}✅ Konfigurasi Supervisor dibuat di $SUPERVISOR_CONF${NC}"

# ── Reload & Start ──
echo -e "\n${CYAN}[3/4] Me-load konfigurasi baru...${NC}"
sudo supervisorctl reread
sudo supervisorctl update
echo -e "${GREEN}✅ Supervisor reread + update selesai.${NC}"

echo -e "\n${CYAN}[4/4] Menjalankan worker...${NC}"
sudo supervisorctl start cashbekas-moderation:* 2>/dev/null || true
sudo supervisorctl start cashbekas-default:* 2>/dev/null || true

# ── Cek status ──
sleep 1
echo -e "\n${CYAN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${CYAN}  Status Worker${NC}"
echo -e "${CYAN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
sudo supervisorctl status cashbekas-moderation:* cashbekas-default:*

echo -e "\n${GREEN}✅ Selesai! Queue worker berjalan otomatis.${NC}"
echo -e "${GREEN}   Worker akan:${NC}"
echo -e "${GREEN}   - Jalan sejak server boot${NC}"
echo -e "${GREEN}   - Restart otomatis kalau crash${NC}"
echo -e "${GREEN}   - Logging ke $LOG_DIR/queue-worker.log${NC}"
echo -e ""
echo -e "${YELLOW}📌 Perintah berguna:${NC}"
echo -e "   sudo supervisorctl status        # Cek status semua worker"
echo -e "   sudo supervisorctl restart all    # Restart worker"
echo -e "   tail -f $LOG_DIR/queue-worker.log  # Lihat log realtime"
