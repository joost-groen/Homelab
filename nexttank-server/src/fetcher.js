const cron = require('node-cron');
const { fetchPrices, fetchStationDetail } = require('./tankerkoenig');
const { getDb } = require('./database');

const FUEL_TYPES = ['e5', 'e10', 'diesel'];

/**
 * Upsert station metadata into the database
 */
function upsertStation(station) {
  const db = getDb();
  const stmt = db.prepare(`
    INSERT INTO stations (id, name, brand, street, house_number, post_code, place, lat, lng, is_open, updated_at)
    VALUES (@id, @name, @brand, @street, @house_number, @post_code, @place, @lat, @lng, @is_open, datetime('now'))
    ON CONFLICT(id) DO UPDATE SET
      name = @name,
      brand = @brand,
      street = @street,
      house_number = @house_number,
      post_code = @post_code,
      place = @place,
      lat = @lat,
      lng = @lng,
      is_open = @is_open,
      updated_at = datetime('now')
  `);

  stmt.run({
    id: station.id,
    name: station.name,
    brand: station.brand,
    street: station.street,
    house_number: station.houseNumber || '',
    post_code: station.postCode ? String(station.postCode) : '',
    place: station.place,
    lat: station.lat,
    lng: station.lng,
    is_open: station.isOpen ? 1 : 0,
  });
}

/**
 * Insert a price record
 */
function insertPrice(stationId, fuelType, price) {
  const db = getDb();
  const stmt = db.prepare(`
    INSERT INTO prices (station_id, fuel_type, price, fetched_at)
    VALUES (?, ?, ?, datetime('now'))
  `);
  stmt.run(stationId, fuelType, price);
}

/**
 * Fetch and store current prices for all configured stations
 */
async function fetchAndStorePrices() {
  const apiKey = process.env.TANKERKOENIG_API_KEY;
  const stationIds = process.env.STATION_IDS.split(',').map(s => s.trim());

  console.log(`[${new Date().toISOString()}] Fetching prices...`);

  try {
    const prices = await fetchPrices(stationIds, apiKey);

    const db = getDb();
    const insertMany = db.transaction(() => {
      for (const [stationId, stationData] of Object.entries(prices)) {
        if (stationData.status === 'open' || stationData.status === 'closed') {
          // Update open status on station
          const updateOpen = db.prepare(`
            UPDATE stations SET is_open = ?, updated_at = datetime('now') WHERE id = ?
          `);
          updateOpen.run(stationData.status === 'open' ? 1 : 0, stationId);

          if (stationData.status === 'open') {
            for (const fuel of FUEL_TYPES) {
              if (stationData[fuel] !== undefined && stationData[fuel] !== false) {
                insertPrice(stationId, fuel, stationData[fuel]);
              }
            }
          }
        }
      }
    });

    insertMany();
    console.log(`[${new Date().toISOString()}] Prices stored successfully.`);
  } catch (err) {
    console.error(`[${new Date().toISOString()}] Error fetching prices:`, err.message);
  }
}

/**
 * Fetch and store station details for all configured stations
 */
async function fetchAndStoreStationDetails() {
  const apiKey = process.env.TANKERKOENIG_API_KEY;
  const stationIds = process.env.STATION_IDS.split(',').map(s => s.trim());

  console.log(`[${new Date().toISOString()}] Fetching station details...`);

  for (const stationId of stationIds) {
    try {
      const station = await fetchStationDetail(stationId, apiKey);
      upsertStation(station);
      console.log(`  Station "${station.name}" (${station.brand}) stored.`);
    } catch (err) {
      console.error(`  Error fetching station ${stationId}:`, err.message);
    }
  }
}

/**
 * Start the scheduled price fetcher
 */
function startPriceFetcher() {
  const intervalMin = parseInt(process.env.FETCH_INTERVAL_MINUTES, 10) || 5;

  // Initial fetch on startup
  fetchAndStoreStationDetails().then(() => fetchAndStorePrices());

  // Schedule recurring fetch
  const cronExpr = `*/${intervalMin} * * * *`;
  cron.schedule(cronExpr, () => {
    fetchAndStorePrices();
  });

  // Refresh station details once a day at 3:00 AM
  cron.schedule('0 3 * * *', () => {
    fetchAndStoreStationDetails();
  });

  console.log(`Price fetcher scheduled every ${intervalMin} minutes.`);
}

module.exports = { startPriceFetcher, fetchAndStorePrices, fetchAndStoreStationDetails };
