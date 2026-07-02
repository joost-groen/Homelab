# Wir nutzen Nginx (Alpine Version) als sehr kleinen, schnellen Webserver
FROM nginx:alpine

# Wir kopieren deine HTML-Datei in den öffentlichen Ordner des Webservers
# WICHTIG: Wir benennen sie dabei in 'index.html' um, damit sie automatisch geladen wird,
# wenn man die Seite aufruft.
COPY lenz_final.html /usr/share/nginx/html/index.html

# (Optional) Eigene Nginx-Konfiguration kopieren, falls nötig. 
# Für diese einfache Datei reicht der Standard.

# Port 80 freigeben (Doku)
EXPOSE 90
