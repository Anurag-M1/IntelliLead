#!/bin/sh

# Generate self-signed certificate placeholders if they do not exist
domains="app.domain.com api.domain.com n8n.domain.com"

for domain in $domains; do
  dir="/etc/nginx/ssl/live/$domain"
  mkdir -p "$dir"
  if [ ! -f "$dir/fullchain.pem" ] || [ ! -f "$dir/privkey.pem" ]; then
    echo "Generating self-signed certificate placeholder for $domain..."
    openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
      -keyout "$dir/privkey.pem" \
      -out "$dir/fullchain.pem" \
      -subj "/CN=$domain"
  fi
done

echo "Starting Nginx reverse proxy..."
exec nginx -g "daemon off;"
