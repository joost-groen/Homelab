# Homelab Infrastructure

Sanitized Docker Compose and application configuration for a personal homelab.

This repository intentionally excludes secrets, `.env` files, certificates, databases, media libraries, generated service state, logs, caches, and dependency folders. Use the included `.env.example` files as templates for local values.

## Included Services

- Authentik
- Changedetection.io
- Cineprime
- Cloudflare Tunnel
- Homer
- Jellyfin
- Minecraft
- n8n
- Navidrome
- Nextcloud
- Pi-hole
- Plex
- Portainer
- Teamspeak
- Traefik

## Notes

The compose files assume pre-created Docker networks such as `frontend` and `backend` where referenced. Runtime volumes and service data are not tracked.
