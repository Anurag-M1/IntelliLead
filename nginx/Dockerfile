FROM nginx:alpine

# Copy config
COPY nginx.conf /etc/nginx/nginx.conf

# Install openssl for certificate generation
RUN apk add --no-cache openssl

# Startup script to ensure SSL directories and files exist
COPY entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh

ENTRYPOINT ["/entrypoint.sh"]
