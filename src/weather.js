/**
 * CricPick Weather & Dew Engine (weather.js)
 * ---------------------------------------------------------------------------
 * Fetches live weather from the free Open-Meteo API (no API key required)
 * and calculates dew point and dew risk using the Magnus formula.
 */

const MAGNUS_A = 17.62;
const MAGNUS_B = 243.12;

/**
 * Calculates the dew point temperature (°C) using the Magnus formula:
 *   g = ln(RH / 100) + (a * T) / (b + T)
 *   dewPoint = (b * g) / (a - g)
 * where a = 17.62, b = 243.12, T = air temperature (°C), RH = relative humidity (%).
 *
 * @param {number} temperatureC - Air temperature in Celsius
 * @param {number} humidityPct - Relative humidity percentage (1 to 100)
 * @returns {number} Dew point in Celsius (rounded to 1 decimal place)
 */
export function calculateDewPoint(temperatureC, humidityPct) {
  // Clamp humidity slightly above 0 so Math.log never returns -Infinity
  const safeRH = Math.min(100, Math.max(1, Number(humidityPct) || 50));
  const safeT = Number(temperatureC) || 20;

  const g = Math.log(safeRH / 100) + (MAGNUS_A * safeT) / (MAGNUS_B + safeT);
  const dewPoint = (MAGNUS_B * g) / (MAGNUS_A - g);
  return Number(dewPoint.toFixed(1));
}

/**
 * Assesses dew likelihood ('Low' | 'Medium' | 'High') for cricket conditions.
 * Dew is likely when (temperature - dewPoint) < 3°C AND humidity > 70%.
 *
 * @param {number} temperatureC
 * @param {number} humidityPct
 * @returns {{
 *   dewPoint: number,
 *   spread: number,
 *   level: 'Low' | 'Medium' | 'High',
 *   isDewLikely: boolean,
 *   explanation: string
 * }}
 */
export function assessDewRisk(temperatureC, humidityPct) {
  const safeT = Number(temperatureC);
  const safeRH = Number(humidityPct);
  const dewPoint = calculateDewPoint(safeT, safeRH);
  const spread = Number((safeT - dewPoint).toFixed(1));

  const isDewLikely = spread < 3 && safeRH > 70;

  let level = 'Low';
  let explanation =
    "Little to no dew expected, so spinners will grip the ball well and winning the toss won't give a big edge.";

  if (isDewLikely) {
    level = 'High';
    explanation =
      'Heavy dew will make the ball wet and slippery for spinners, so teams winning the toss usually choose to bowl first.';
  } else if (spread < 5.5 && safeRH >= 60) {
    level = 'Medium';
    explanation =
      'Some evening dew may show up later, giving chasing batters a small boost and making the ball slightly slippery for spinners.';
  }

  return {
    dewPoint,
    spread,
    level,
    isDewLikely,
    explanation,
  };
}

/**
 * Fetches current weather for a stadium's latitude and longitude from Open-Meteo.
 * Returns a clean object with temperature, humidity, windSpeed, and rainProbability,
 * or a friendly error state if the network request fails.
 *
 * @param {number} latitude
 * @param {number} longitude
 * @returns {Promise<{
 *   ok: boolean,
 *   data?: {
 *     temperature: number,
 *     humidity: number,
 *     windSpeed: number,
 *     rainProbability: number,
 *     fetchedAt: string
 *   },
 *   error?: string
 * }>}
 */
export async function fetchVenueWeather(latitude, longitude) {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(latitude)}` +
    `&longitude=${encodeURIComponent(longitude)}` +
    `&current=temperature_2m,relative_humidity_2m,wind_speed_10m,precipitation_probability` +
    `&hourly=precipitation_probability&forecast_days=1`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 7000);

  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) {
      throw new Error(`Weather service returned status ${response.status}`);
    }
    const json = await response.json();
    const current = json.current || {};

    const temperature = Number(
      typeof current.temperature_2m === 'number' ? current.temperature_2m : 24
    );
    const humidity = Number(
      typeof current.relative_humidity_2m === 'number' ? current.relative_humidity_2m : 60
    );
    const windSpeed = Number(
      typeof current.wind_speed_10m === 'number' ? current.wind_speed_10m : 12
    );

    // Use current precipitation_probability if available, otherwise peak of next few hours
    let rainProbability = 10;
    if (typeof current.precipitation_probability === 'number') {
      rainProbability = current.precipitation_probability;
    } else if (Array.isArray(json.hourly?.precipitation_probability)) {
      const upcoming = json.hourly.precipitation_probability.slice(0, 6);
      rainProbability = upcoming.length ? Math.max(...upcoming) : 10;
    }

    return {
      ok: true,
      data: {
        temperature: Math.round(temperature * 10) / 10,
        humidity: Math.round(humidity),
        windSpeed: Math.round(windSpeed),
        rainProbability: Math.round(rainProbability),
        fetchedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    };
  } catch (err) {
    return {
      ok: false,
      error:
        'Live stadium weather is temporarily unavailable. You can retry or review the pitch conditions below.',
    };
  } finally {
    clearTimeout(timer);
  }
}
