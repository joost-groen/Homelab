# NextTank Server

Server zum Sammeln und Bereitstellen von Tankpreis-Statistiken über die [Tankerkoenig API](https://creativecommons.tankerkoenig.de/).

## Features

- **Automatisches Sammeln**: Tankpreise werden alle 5 Minuten abgerufen und in SQLite gespeichert
- **REST API**: JSON-API für Website- und iOS-App-Anbindung
- **Statistiken**: Durchschnitt, Min, Max, tägliche & stündliche Auswertungen
- **Vergleich**: Preisvergleich zwischen den konfigurierten Tankstellen
- **CORS aktiviert**: Direkter Zugriff aus Web-Apps und iOS-Apps

## Setup

```bash
# Dependencies installieren
npm install

# .env konfigurieren (API Key und Station IDs eintragen)
cp .env.example .env

# Server starten
npm start

# Oder im Entwicklungsmodus (Auto-Reload)
npm run dev
```

## Umgebungsvariablen (.env)

| Variable | Beschreibung | Default |
|---|---|---|
| `TANKERKOENIG_API_KEY` | API Key von Tankerkoenig | - |
| `STATION_IDS` | Komma-getrennte Tankstellen-IDs | - |
| `PORT` | Server Port | 3000 |
| `FETCH_INTERVAL_MINUTES` | Abruf-Intervall in Minuten | 5 |
| `DB_PATH` | Pfad zur SQLite-Datenbank | `./data/tankpreise.db` |

## API Endpunkte

### Tankstellen

| Methode | Endpunkt | Beschreibung |
|---|---|---|
| GET | `/api/stations` | Alle Tankstellen auflisten |
| GET | `/api/stations/:id` | Details einer Tankstelle |

### Preise

| Methode | Endpunkt | Beschreibung |
|---|---|---|
| GET | `/api/prices/current` | Aktuelle Preise aller Tankstellen |
| GET | `/api/prices/history/:stationId` | Preisverlauf einer Tankstelle |

**Query Parameter für `/api/prices/history/:stationId`:**
- `fuel` — `e5`, `e10`, oder `diesel` (Standard: alle)
- `from` — ISO-Datum (Standard: vor 7 Tagen)
- `to` — ISO-Datum (Standard: jetzt)
- `limit` — Max. Datensätze (Standard: 1000, Max: 10000)

### Statistiken

| Methode | Endpunkt | Beschreibung |
|---|---|---|
| GET | `/api/stats/:stationId` | Zusammenfassung (Min/Max/Avg) |
| GET | `/api/stats/daily/:stationId` | Tägliche Durchschnitte (für Charts) |
| GET | `/api/stats/hourly/:stationId` | Stündliche Durchschnitte (beste Tankzeit) |

**Gemeinsame Query Parameter:**
- `fuel` — `e5`, `e10`, oder `diesel`
- `from` — ISO-Datum (Standard: vor 30 Tagen)
- `to` — ISO-Datum (Standard: jetzt)

### Vergleich

| Methode | Endpunkt | Beschreibung |
|---|---|---|
| GET | `/api/compare` | Preisvergleich zwischen Tankstellen |

**Query Parameter:**
- `fuel` — `e5`, `e10`, oder `diesel` (Standard: `e5`)

### System

| Methode | Endpunkt | Beschreibung |
|---|---|---|
| GET | `/health` | Health Check |

## Beispiel-Antworten

### GET /api/prices/current
```json
{
  "ok": true,
  "stations": [
    {
      "stationId": "abc-123",
      "stationName": "Example Tankstelle",
      "stationBrand": "ARAL",
      "isOpen": true,
      "prices": {
        "e5": { "price": 1.659, "fetchedAt": "2026-03-05T12:00:00.000Z" },
        "e10": { "price": 1.599, "fetchedAt": "2026-03-05T12:00:00.000Z" },
        "diesel": { "price": 1.459, "fetchedAt": "2026-03-05T12:00:00.000Z" }
      }
    }
  ]
}
```

### GET /api/stats/:stationId
```json
{
  "ok": true,
  "stationId": "abc-123",
  "from": "2026-02-03T12:00:00.000Z",
  "to": "2026-03-05T12:00:00.000Z",
  "stats": [
    {
      "fuelType": "e5",
      "minPrice": 1.599,
      "maxPrice": 1.759,
      "avgPrice": 1.672,
      "currentPrice": 1.659,
      "dataPoints": 8640
    }
  ]
}
```

## Zugriff von anderen Geräten (iOS App / Website)

Der Server läuft standardmäßig auf `http://localhost:3000`, was nur auf dem gleichen Rechner funktioniert. Um von einer iOS-App oder einem anderen Gerät im Netzwerk darauf zuzugreifen, brauchst du die **lokale IP-Adresse** deines Macs.

### 1. Lokale IP herausfinden

Auf dem Mac im Terminal:

```bash
ipconfig getifaddr en0
```

Das gibt z.B. `192.168.178.189` zurück.

> **Tipp:** Die IP findest du auch unter **Systemeinstellungen → Netzwerk → WLAN → Details → TCP/IP**.

### 2. Server starten

```bash
npm start
```

Der Server lauscht auf allen Netzwerk-Interfaces, also auch auf deiner lokalen IP.

### 3. API-Aufrufe mit der IP

Ersetze `localhost` durch die IP deines Macs. Beispiele:

| Abfrage | URL |
|---|---|
| Aktuelle Preise | `http://192.168.178.189:3000/api/prices/current` |
| Alle Tankstellen | `http://192.168.178.189:3000/api/stations` |
| Statistiken | `http://192.168.178.189:3000/api/stats/abe9217c-d765-4b63-724e-1b3dcfb7b113` |
| Tägliche Werte | `http://192.168.178.189:3000/api/stats/daily/abe9217c-d765-4b63-724e-1b3dcfb7b113` |
| Stündliche Werte | `http://192.168.178.189:3000/api/stats/hourly/abe9217c-d765-4b63-724e-1b3dcfb7b113?fuel=e5` |
| Preisvergleich | `http://192.168.178.189:3000/api/compare?fuel=diesel` |
| Verlauf (7 Tage) | `http://192.168.178.189:3000/api/prices/history/abe9217c-d765-4b63-724e-1b3dcfb7b113?fuel=e10` |
| Health Check | `http://192.168.178.189:3000/health` |

### 4. In der iOS-App verwenden (Swift)

```swift
let baseURL = "http://192.168.178.189:3000"

// Aktuelle Preise abrufen
let url = URL(string: "\(baseURL)/api/prices/current")!
let (data, _) = try await URLSession.shared.data(from: url)
let result = try JSONDecoder().decode(PricesResponse.self, from: data)
```

> **Wichtig:** In der iOS-App muss `App Transport Security` für lokale HTTP-Verbindungen konfiguriert werden. Füge in `Info.plist` hinzu:
> ```xml
> <key>NSAppTransportSecurity</key>
> <dict>
>   <key>NSAllowsLocalNetworking</key>
>   <true/>
> </dict>
> ```

### 5. Von einer Website (JavaScript)

```javascript
const BASE_URL = 'http://192.168.178.189:3000';

// Aktuelle Preise laden
const res = await fetch(`${BASE_URL}/api/prices/current`);
const data = await res.json();
console.log(data.stations);
```

CORS ist bereits aktiviert — Aufrufe aus dem Browser funktionieren direkt.

### Hinweise

- **Gleiches WLAN nötig**: Dein iPhone / Browser und der Mac müssen im selben Netzwerk sein.
- **IP kann sich ändern**: Wenn dein Router per DHCP die IP zuweist, kann sie sich nach einem Neustart ändern. Du kannst im Router eine feste IP für deinen Mac vergeben.
- **Firewall**: Falls die Verbindung nicht klappt, prüfe unter **Systemeinstellungen → Netzwerk → Firewall**, ob eingehende Verbindungen erlaubt sind.

## Projektstruktur

```
NextTank-Server/
├── src/
│   ├── server.js         # Express App & Startup
│   ├── database.js       # SQLite Setup & Schema
│   ├── routes.js         # API Endpunkte
│   ├── fetcher.js        # Cron-Job für Preisabruf
│   └── tankerkoenig.js   # Tankerkoenig API Client
├── data/                  # SQLite Datenbank (auto-generiert)
├── .env                   # Konfiguration
├── .env.example
├── package.json
└── README.md
```
