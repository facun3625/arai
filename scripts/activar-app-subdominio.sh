#!/usr/bin/env bash
# Activa app.yerbamatearai.com.ar como dominio principal de Araí. Correr como root en el servidor.
set -euo pipefail
cd /root/arai/arai

# 1) Puerto real de la app (el que escucha el proceso de pm2 "arai")
PID=$(pm2 pid arai)
PORT=$(ss -ltnp | grep "pid=$PID," | grep -oE ':[0-9]+ ' | head -1 | tr -d ': ')
[ -z "$PORT" ] && PORT=$(ss -ltnp | grep -oE ':300[0-9]+ .*node' | head -1 | grep -oE '^:[0-9]+' | tr -d ':')
echo "Puerto de la app: ${PORT:?no se pudo detectar}"

# 2) Bloque nginx para el subdominio (el sitio actual del dominio raíz no se toca)
cat > /etc/nginx/sites-available/arai-app <<EOF
server {
    server_name app.yerbamatearai.com.ar;
    location / {
        proxy_pass http://localhost:$PORT;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }
    location /uploads/ {
        alias /root/arai/arai/public/uploads/;
    }
    listen 80;
}
EOF
ln -sf /etc/nginx/sites-available/arai-app /etc/nginx/sites-enabled/arai-app
nginx -t && systemctl reload nginx

# 3) Certificado SSL
certbot --nginx -d app.yerbamatearai.com.ar --non-interactive --agree-tos --redirect

# 4) URL base de la app
cp .env ".env.bak.$(date +%Y%m%d%H%M)"
if grep -q '^NEXTAUTH_URL=' .env; then
  sed -i 's#^NEXTAUTH_URL=.*#NEXTAUTH_URL="https://app.yerbamatearai.com.ar"#' .env
else
  echo 'NEXTAUTH_URL="https://app.yerbamatearai.com.ar"' >> .env
fi

# 5) Deploy
git pull origin main
npm run build
pm2 restart arai

echo
curl -sI https://app.yerbamatearai.com.ar | head -1
curl -sI https://yerbamatearai.com.ar | grep -iE '^HTTP|^location'
