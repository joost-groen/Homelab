const BASE_URL = 'https://creativecommons.tankerkoenig.de/json';

/**
 * Fetch current prices for multiple stations
 */
async function fetchPrices(stationIds, apiKey) {
  const ids = Array.isArray(stationIds) ? stationIds.join(',') : stationIds;
  const url = `${BASE_URL}/prices.php?ids=${ids}&apikey=${apiKey}`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Tankerkoenig prices API error: ${response.status}`);
  }

  const data = await response.json();
  if (!data.ok) {
    throw new Error(`Tankerkoenig API returned error: ${data.message || 'Unknown'}`);
  }

  return data.prices;
}

/**
 * Fetch detailed info for a single station
 */
async function fetchStationDetail(stationId, apiKey) {
  const url = `${BASE_URL}/detail.php?id=${stationId}&apikey=${apiKey}`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Tankerkoenig detail API error: ${response.status}`);
  }

  const data = await response.json();
  if (!data.ok) {
    throw new Error(`Tankerkoenig API returned error: ${data.message || 'Unknown'}`);
  }

  return data.station;
}

module.exports = { fetchPrices, fetchStationDetail };
