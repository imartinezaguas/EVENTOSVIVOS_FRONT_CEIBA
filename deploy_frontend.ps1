# Script de despliegue automático para Frontend EventosVivos
$VPS_IP = "72.61.70.56"
$LOCAL_ROOT_PATH = "C:\Users\ingen\OneDrive\Escritorio\Angular\CEIBA\EV_FRONT\EventosVivos"
$REMOTE_DIR = "/var/www/eventosvivos-front"

Write-Host "==========================================================" -ForegroundColor Green
Write-Host "Iniciando despliegue del FRONTEND EventosVivos a VPS ($VPS_IP)" -ForegroundColor Green
Write-Host "==========================================================" -ForegroundColor Green

# 1. Crear carpeta remota
Write-Host "[1/4] Creando directorio remoto $REMOTE_DIR..." -ForegroundColor Cyan
ssh root@$VPS_IP "mkdir -p $REMOTE_DIR"

# 2. Subir los archivos compilados de Angular
Write-Host "[2/4] Subiendo carpeta dist (archivos compilados de Angular)..." -ForegroundColor Cyan
# Limpiar la carpeta dist remota (si existe) para evitar basura de versiones anteriores
ssh root@$VPS_IP "rm -rf $REMOTE_DIR/dist"
# Asegurarnos de crear la carpeta dist y EventosVivos para mantener la estructura
ssh root@$VPS_IP "mkdir -p $REMOTE_DIR/dist/EventosVivos"
# Subir la carpeta entera
scp -r "$LOCAL_ROOT_PATH\dist\EventosVivos\browser" "root@${VPS_IP}:$REMOTE_DIR/dist/EventosVivos/"

# 3. Subir archivos de Docker y configuracion
Write-Host "[3/4] Subiendo Dockerfile, Nginx y docker-compose..." -ForegroundColor Cyan
scp "$LOCAL_ROOT_PATH\Dockerfile" "root@${VPS_IP}:$REMOTE_DIR/"
scp "$LOCAL_ROOT_PATH\nginx-custom.conf" "root@${VPS_IP}:$REMOTE_DIR/"
scp "$LOCAL_ROOT_PATH\docker-compose.yml" "root@${VPS_IP}:$REMOTE_DIR/"

# 4. Ejecutar la compilación y arranque en el servidor VPS
Write-Host "[4/4] Levantando el contenedor con docker-compose en el VPS..." -ForegroundColor Cyan
ssh root@$VPS_IP "cd $REMOTE_DIR && docker compose up -d --build"

Write-Host "==========================================================" -ForegroundColor Green
Write-Host "¡Despliegue finalizado exitosamente!" -ForegroundColor Green
Write-Host "Espera unos segundos para que Traefik genere el certificado SSL." -ForegroundColor Green
Write-Host "Luego ingresa a https://eventosvivos.cephasco.com" -ForegroundColor Green
Write-Host "==========================================================" -ForegroundColor Green
