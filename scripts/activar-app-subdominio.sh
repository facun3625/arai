#!/usr/bin/env bash
# Activa app.yerbamatearai.com.ar como dominio principal de Araí. Correr como root en el servidor.
set -euo pipefail
cd /root/arai/arai

# 1) A dónde manda hoy nginx el dominio actual: el subdominio usa exactamente el mismo destino
UPSTREAM=$(grep -l "yerbamatearai.com.ar" /etc/nginx/sites-enabled/* | grep -v arai-app \
  | xargs grep -hoE 'proxy_pass +http://[^;]+' | head -1 | awk '{print $2}' || true)
echo ">> La tienda corre en: ${UPSTREAM:?no se encontró el proxy_pass del dominio actual en nginx}"

# 2) Bloque nginx para el subdominio (el sitio actual del dominio raíz no se toca)
cat > /etc/nginx/sites-available/arai-app <<EOF
server {
    server_name app.yerbamatearai.com.ar;
    location / {
        proxy_pass $UPSTREAM;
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
echo ">> Configurando nginx"
nginx -t && systemctl reload nginx

# 3) Certificado SSL
echo ">> Sacando certificado SSL"
certbot --nginx -d app.yerbamatearai.com.ar --non-interactive --agree-tos --redirect

# 4) URL base de la app
echo ">> Actualizando NEXTAUTH_URL"
cp .env ".env.bak.$(date +%Y%m%d%H%M)"
if grep -q '^NEXTAUTH_URL=' .env; then
  sed -i 's#^NEXTAUTH_URL=.*#NEXTAUTH_URL="https://app.yerbamatearai.com.ar"#' .env
else
  echo 'NEXTAUTH_URL="https://app.yerbamatearai.com.ar"' >> .env
fi

# 5) Deploy (prisma db push solo agrega lo nuevo; se niega si algo borrara datos)
echo ">> Deploy"
git pull origin main
npx prisma db push --skip-generate
npx prisma generate
npm run build
pm2 restart arai

echo
curl -sI https://app.yerbamatearai.com.ar | head -1
curl -sI https://yerbamatearai.com.ar | grep -iE '^HTTP|^location'
