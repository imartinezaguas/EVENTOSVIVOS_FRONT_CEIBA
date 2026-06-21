# Usamos una imagen de nginx super ligera
FROM nginx:alpine

# Copiamos nuestra configuracion de nginx personalizada para Angular
COPY nginx-custom.conf /etc/nginx/conf.d/default.conf

# Copiamos los archivos estaticos generados por "ng build" al servidor web
COPY dist/EventosVivos/browser /usr/share/nginx/html

# Exponemos el puerto 80 (Traefik se conectara aqui)
EXPOSE 80

# Comando para iniciar Nginx
CMD ["nginx", "-g", "daemon off;"]
