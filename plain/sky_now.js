// The real sky, now: where the sun and the moon are at a moment, and how much of the moon is lit, worked out from the
// clock and the browser's time zone alone, never a location. The zone's own city gives the latitude where it's one we
// know; otherwise the latitude is a guess from the zone's region, and the longitude is the zone's standard offset,
// fifteen degrees an hour.
//
// Low-precision formulas (the Astronomical Almanac's, as in Meeus): the sun to a hundredth of a degree, the moon to a
// few tenths, far finer than a city's sky needs. Directions as the film has them: azimuth from north (0, towards -z)
// turning east (+x), and height above the horizon, in radians.

const RAD = Math.PI / 180;

// the zone's city: [latitude, longitude] (a rough place, only for the sky's sake)
const ZONES = {
  'Europe/London': [51.5, -0.1], 'Europe/Dublin': [53.3, -6.3], 'Europe/Lisbon': [38.7, -9.1], 'Europe/Paris': [48.9, 2.4],
  'Europe/Madrid': [40.4, -3.7], 'Europe/Berlin': [52.5, 13.4], 'Europe/Amsterdam': [52.4, 4.9], 'Europe/Brussels': [50.8, 4.4],
  'Europe/Rome': [41.9, 12.5], 'Europe/Stockholm': [59.3, 18.1], 'Europe/Oslo': [59.9, 10.8], 'Europe/Copenhagen': [55.7, 12.6],
  'Europe/Helsinki': [60.2, 24.9], 'Europe/Warsaw': [52.2, 21.0], 'Europe/Athens': [38.0, 23.7], 'Europe/Istanbul': [41.0, 29.0],
  'Europe/Moscow': [55.8, 37.6], 'Europe/Zurich': [47.4, 8.5], 'Europe/Vienna': [48.2, 16.4], 'Europe/Prague': [50.1, 14.4],
  'America/New_York': [40.7, -74.0], 'America/Chicago': [41.9, -87.6], 'America/Denver': [39.7, -105.0],
  'America/Los_Angeles': [34.1, -118.2], 'America/Toronto': [43.7, -79.4], 'America/Vancouver': [49.3, -123.1],
  'America/Mexico_City': [19.4, -99.1], 'America/Sao_Paulo': [-23.6, -46.6], 'America/Argentina/Buenos_Aires': [-34.6, -58.4],
  'America/Phoenix': [33.4, -112.1], 'America/Anchorage': [61.2, -149.9], 'Pacific/Honolulu': [21.3, -157.9],
  'Asia/Tokyo': [35.7, 139.7], 'Asia/Seoul': [37.6, 127.0], 'Asia/Shanghai': [31.2, 121.5], 'Asia/Hong_Kong': [22.3, 114.2],
  'Asia/Singapore': [1.3, 103.8], 'Asia/Kolkata': [22.6, 88.4], 'Asia/Dubai': [25.2, 55.3], 'Asia/Bangkok': [13.8, 100.5],
  'Asia/Jakarta': [-6.2, 106.8], 'Australia/Sydney': [-33.9, 151.2], 'Australia/Melbourne': [-37.8, 145.0],
  'Australia/Perth': [-31.95, 115.9], 'Pacific/Auckland': [-36.8, 174.8], 'Africa/Johannesburg': [-26.2, 28.0],
  'Africa/Cairo': [30.0, 31.2], 'Africa/Lagos': [6.5, 3.4], 'Africa/Nairobi': [-1.3, 36.8],
};
const SOUTH = ['Australia/', 'Pacific/Auckland', 'America/Sao_Paulo', 'America/Argentina', 'America/Santiago',
  'Africa/Johannesburg', 'America/Lima'];

// Where the viewer roughly is, from the time zone (and its offset in January, which is standard time in the north).
export function place(zone = Intl.DateTimeFormat().resolvedOptions().timeZone) {
  if (ZONES[zone]) return { lat: ZONES[zone][0], lon: ZONES[zone][1], zone };
  const jan = -new Date(new Date().getFullYear(), 0, 1).getTimezoneOffset() / 60;
  const lat = SOUTH.some(z => zone?.startsWith(z)) ? -35 : 45;
  return { lat, lon: jan * 15, zone };
}

const days = ms => ms / 86400000 + 2440587.5 - 2451545.0;     // days since J2000.0

// the sun's right ascension and declination (radians), and its ecliptic longitude
function sunEq(d) {
  const g = (357.529 + 0.98560028 * d) * RAD;
  const q = 280.459 + 0.98564736 * d;
  const L = (q + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g)) * RAD;
  const e = (23.439 - 0.00000036 * d) * RAD;
  return { ra: Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)), dec: Math.asin(Math.sin(e) * Math.sin(L)), L };
}

// the moon's (geocentric; low precision: its main terms only)
function moonEq(d) {
  const L = (218.316 + 13.176396 * d) * RAD;          // mean longitude
  const M = (134.963 + 13.064993 * d) * RAD;          // mean anomaly
  const F = (93.272 + 13.229350 * d) * RAD;           // mean distance from its node
  const D = (297.850 + 12.190749 * d) * RAD;          // mean elongation
  const Ms = (357.529 + 0.98560028 * d) * RAD;
  const lon = L + (6.289 * Math.sin(M) + 1.274 * Math.sin(2 * D - M) + 0.658 * Math.sin(2 * D) + 0.214 * Math.sin(2 * M)
    - 0.186 * Math.sin(Ms) - 0.114 * Math.sin(2 * F)) * RAD;
  const lat = (5.128 * Math.sin(F)) * RAD;
  const e = (23.439 - 0.00000036 * d) * RAD;
  const ra = Math.atan2(Math.sin(lon) * Math.cos(e) - Math.tan(lat) * Math.sin(e), Math.cos(lon));
  const dec = Math.asin(Math.sin(lat) * Math.cos(e) + Math.cos(lat) * Math.sin(e) * Math.sin(lon));
  return { ra, dec, lon, lat };
}

// from right ascension and declination to azimuth (from north, east positive) and height, at a place and moment
function horizon({ ra, dec }, d, lat, lon) {
  const gmst = (280.46061837 + 360.98564736629 * d) * RAD;
  const H = gmst + lon * RAD - ra;                     // the hour angle
  const phi = lat * RAD;
  const el = Math.asin(Math.sin(phi) * Math.sin(dec) + Math.cos(phi) * Math.cos(dec) * Math.cos(H));
  const az = Math.atan2(-Math.sin(H) * Math.cos(dec), Math.cos(phi) * Math.sin(dec) - Math.sin(phi) * Math.cos(dec) * Math.cos(H));
  return { az: (az + 2 * Math.PI) % (2 * Math.PI), el };
}

// The sky at a moment (ms since 1970): the sun's and the moon's places, and the moon's phase: the angle at the moon
// between the sun and us (0: full; pi: new), and the share of its disc that's lit.
export function skyAt(ms, where = place()) {
  const d = days(ms);
  const s = sunEq(d), m = moonEq(d);
  const sun = horizon(s, d, where.lat, where.lon), moon = horizon(m, d, where.lat, where.lon);
  // the elongation (the angle between them, seen from here), and so the phase angle (the sun ~400 times further off)
  const elong = Math.acos(Math.cos(m.lat) * Math.cos(m.lon - s.L));
  const phase = Math.atan2(1.496e8 * Math.sin(elong), 384400 - 1.496e8 * Math.cos(elong));
  return { sun, moon, phase, lit: (1 + Math.cos(phase)) / 2, where };
}
