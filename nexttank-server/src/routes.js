const express = require('express');
const { getDb } = require('./database');

const router = express.Router();

// ──────────────────────────────────────────────
//  GET /api/stations
//  List all tracked stations
// ──────────────────────────────────────────────
router.get('/stations', (req, res) => {
  const db = getDb();
  const stations = db.prepare('SELECT * FROM stations ORDER BY name').all();

  res.json({
    ok: true,
    stations: stations.map(formatStation),
  });
});

// ──────────────────────────────────────────────
//  GET /api/stations/:id
//  Get details for a single station
// ──────────────────────────────────────────────
router.get('/stations/:id', (req, res) => {
  const db = getDb();
  const station = db.prepare('SELECT * FROM stations WHERE id = ?').get(req.params.id);

  if (!station) {
    return res.status(404).json({ ok: false, error: 'Station not found' });
  }

  res.json({ ok: true, station: formatStation(station) });
});

// ──────────────────────────────────────────────
//  GET /api/prices/current
//  Get latest prices for all stations
// ──────────────────────────────────────────────
router.get('/prices/current', (req, res) => {
  const db = getDb();

  const prices = db.prepare(`
    SELECT p.station_id, p.fuel_type, p.price, p.fetched_at,
           s.name AS station_name, s.brand AS station_brand, s.is_open
    FROM prices p
    INNER JOIN stations s ON s.id = p.station_id
    WHERE p.id IN (
      SELECT id FROM prices p2
      WHERE p2.station_id = p.station_id AND p2.fuel_type = p.fuel_type
      ORDER BY p2.fetched_at DESC
      LIMIT 1
    )
    ORDER BY s.name, p.fuel_type
  `).all();

  // Group by station
  const grouped = {};
  for (const row of prices) {
    if (!grouped[row.station_id]) {
      grouped[row.station_id] = {
        stationId: row.station_id,
        stationName: row.station_name,
        stationBrand: row.station_brand,
        isOpen: !!row.is_open,
        prices: {},
      };
    }
    grouped[row.station_id].prices[row.fuel_type] = {
      price: row.price,
      fetchedAt: row.fetched_at,
    };
  }

  res.json({ ok: true, stations: Object.values(grouped) });
});

// ──────────────────────────────────────────────
//  GET /api/prices/history/:stationId
//  Get price history for a station
//  Query params:
//    fuel  - e5, e10, diesel (default: all)
//    from  - ISO date string (default: 7 days ago)
//    to    - ISO date string (default: now)
//    limit - max records (default: 1000)
// ──────────────────────────────────────────────
router.get('/prices/history/:stationId', (req, res) => {
  const db = getDb();
  const { stationId } = req.params;
  const { fuel, from, to, limit } = req.query;

  // Defaults
  const defaultFrom = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
  const fromDate = from || defaultFrom;
  const toDate = to || new Date().toISOString();
  const maxLimit = Math.min(parseInt(limit, 10) || 1000, 10000);

  let query = `
    SELECT fuel_type, price, fetched_at
    FROM prices
    WHERE station_id = ?
      AND fetched_at >= ?
      AND fetched_at <= ?
  `;
  const params = [stationId, fromDate, toDate];

  if (fuel && ['e5', 'e10', 'diesel'].includes(fuel)) {
    query += ' AND fuel_type = ?';
    params.push(fuel);
  }

  query += ' ORDER BY fetched_at ASC LIMIT ?';
  params.push(maxLimit);

  const rows = db.prepare(query).all(...params);

  res.json({
    ok: true,
    stationId,
    from: fromDate,
    to: toDate,
    count: rows.length,
    prices: rows.map(r => ({
      fuelType: r.fuel_type,
      price: r.price,
      fetchedAt: r.fetched_at,
    })),
  });
});

// ──────────────────────────────────────────────
//  GET /api/stats/:stationId
//  Get statistics for a station
//  Query params:
//    fuel  - e5, e10, diesel (default: all fuels)
//    from  - ISO date string (default: 30 days ago)
//    to    - ISO date string (default: now)
// ──────────────────────────────────────────────
router.get('/stats/:stationId', (req, res) => {
  const db = getDb();
  const { stationId } = req.params;
  const { fuel, from, to } = req.query;

  const defaultFrom = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
  const fromDate = from || defaultFrom;
  const toDate = to || new Date().toISOString();

  let fuelFilter = '';
  const params = [stationId, fromDate, toDate];

  if (fuel && ['e5', 'e10', 'diesel'].includes(fuel)) {
    fuelFilter = 'AND fuel_type = ?';
    params.push(fuel);
  }

  const stats = db.prepare(`
    SELECT
      fuel_type,
      MIN(price) AS min_price,
      MAX(price) AS max_price,
      ROUND(AVG(price), 3) AS avg_price,
      ROUND(
        (SELECT price FROM prices p2
         WHERE p2.station_id = prices.station_id
           AND p2.fuel_type = prices.fuel_type
           AND p2.fetched_at >= ?
           AND p2.fetched_at <= ?
         ORDER BY p2.fetched_at DESC LIMIT 1), 3
      ) AS current_price,
      COUNT(*) AS data_points
    FROM prices
    WHERE station_id = ?
      AND fetched_at >= ?
      AND fetched_at <= ?
      ${fuelFilter}
    GROUP BY fuel_type
  `).all(fromDate, toDate, ...params);

  res.json({
    ok: true,
    stationId,
    from: fromDate,
    to: toDate,
    stats: stats.map(s => ({
      fuelType: s.fuel_type,
      minPrice: s.min_price,
      maxPrice: s.max_price,
      avgPrice: s.avg_price,
      currentPrice: s.current_price,
      dataPoints: s.data_points,
    })),
  });
});

// ──────────────────────────────────────────────
//  GET /api/stats/daily/:stationId
//  Get daily average prices for charts
//  Query params:
//    fuel  - e5, e10, diesel (default: all)
//    from  - ISO date string (default: 30 days ago)
//    to    - ISO date string (default: now)
// ──────────────────────────────────────────────
router.get('/stats/daily/:stationId', (req, res) => {
  const db = getDb();
  const { stationId } = req.params;
  const { fuel, from, to } = req.query;

  const defaultFrom = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
  const fromDate = from || defaultFrom;
  const toDate = to || new Date().toISOString();

  let fuelFilter = '';
  const params = [stationId, fromDate, toDate];

  if (fuel && ['e5', 'e10', 'diesel'].includes(fuel)) {
    fuelFilter = 'AND fuel_type = ?';
    params.push(fuel);
  }

  const rows = db.prepare(`
    SELECT
      DATE(fetched_at) AS date,
      fuel_type,
      MIN(price) AS min_price,
      MAX(price) AS max_price,
      ROUND(AVG(price), 3) AS avg_price,
      COUNT(*) AS data_points
    FROM prices
    WHERE station_id = ?
      AND fetched_at >= ?
      AND fetched_at <= ?
      ${fuelFilter}
    GROUP BY DATE(fetched_at), fuel_type
    ORDER BY date ASC, fuel_type
  `).all(...params);

  res.json({
    ok: true,
    stationId,
    from: fromDate,
    to: toDate,
    daily: rows.map(r => ({
      date: r.date,
      fuelType: r.fuel_type,
      minPrice: r.min_price,
      maxPrice: r.max_price,
      avgPrice: r.avg_price,
      dataPoints: r.data_points,
    })),
  });
});

// ──────────────────────────────────────────────
//  GET /api/stats/hourly/:stationId
//  Get hourly average prices (for "best time to fuel" analysis)
//  Query params:
//    fuel  - e5, e10, diesel (default: e5)
//    from  - ISO date string (default: 30 days ago)
//    to    - ISO date string (default: now)
// ──────────────────────────────────────────────
router.get('/stats/hourly/:stationId', (req, res) => {
  const db = getDb();
  const { stationId } = req.params;
  const { fuel, from, to } = req.query;

  const fuelType = (fuel && ['e5', 'e10', 'diesel'].includes(fuel)) ? fuel : 'e5';
  const defaultFrom = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
  const fromDate = from || defaultFrom;
  const toDate = to || new Date().toISOString();

  const rows = db.prepare(`
    SELECT
      CAST(strftime('%H', fetched_at) AS INTEGER) AS hour,
      ROUND(AVG(price), 3) AS avg_price,
      MIN(price) AS min_price,
      MAX(price) AS max_price,
      COUNT(*) AS data_points
    FROM prices
    WHERE station_id = ?
      AND fuel_type = ?
      AND fetched_at >= ?
      AND fetched_at <= ?
    GROUP BY hour
    ORDER BY hour
  `).all(stationId, fuelType, fromDate, toDate);

  res.json({
    ok: true,
    stationId,
    fuelType,
    from: fromDate,
    to: toDate,
    hourly: rows.map(r => ({
      hour: r.hour,
      avgPrice: r.avg_price,
      minPrice: r.min_price,
      maxPrice: r.max_price,
      dataPoints: r.data_points,
    })),
  });
});

// ──────────────────────────────────────────────
//  GET /api/compare
//  Compare current prices between all stations
// ──────────────────────────────────────────────
router.get('/compare', (req, res) => {
  const db = getDb();
  const { fuel } = req.query;
  const fuelType = (fuel && ['e5', 'e10', 'diesel'].includes(fuel)) ? fuel : 'e5';

  const rows = db.prepare(`
    SELECT p.station_id, s.name AS station_name, s.brand AS station_brand,
           p.fuel_type, p.price, p.fetched_at
    FROM prices p
    INNER JOIN stations s ON s.id = p.station_id
    WHERE p.fuel_type = ?
      AND p.id IN (
        SELECT id FROM prices p2
        WHERE p2.station_id = p.station_id AND p2.fuel_type = p.fuel_type
        ORDER BY p2.fetched_at DESC
        LIMIT 1
      )
    ORDER BY p.price ASC
  `).all(fuelType);

  res.json({
    ok: true,
    fuelType,
    comparison: rows.map(r => ({
      stationId: r.station_id,
      stationName: r.station_name,
      stationBrand: r.station_brand,
      price: r.price,
      fetchedAt: r.fetched_at,
    })),
  });
});

// ── Helper ───────────────────────────────────
function formatStation(s) {
  return {
    id: s.id,
    name: s.name,
    brand: s.brand,
    street: s.street,
    houseNumber: s.house_number,
    postCode: s.post_code,
    place: s.place,
    lat: s.lat,
    lng: s.lng,
    isOpen: !!s.is_open,
    updatedAt: s.updated_at,
  };
}

module.exports = router;
