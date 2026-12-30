export type Airport = { code: string; city: string; country: string; name: string; lat: number; lon: number; tz: string; top?: boolean };

const a = (code: string, city: string, country: string, name: string, lat: number, lon: number, tz: string, top = false): Airport => ({ code, city, country, name, lat, lon, tz, top });
const BD = "Asia/Dhaka";

export const airports: Airport[] = [
  a("DAC", "Dhaka", "Bangladesh", "Hazrat Shahjalal International", 23.843, 90.398, BD, true),
  a("CXB", "Cox's Bazar", "Bangladesh", "Cox's Bazar Airport", 21.452, 91.964, BD, true),
  a("CGP", "Chattogram", "Bangladesh", "Shah Amanat International", 22.25, 91.813, BD, true),
  a("ZYL", "Sylhet", "Bangladesh", "Osmani International", 24.963, 91.867, BD, true),
  a("JSR", "Jashore", "Bangladesh", "Jashore Airport", 23.184, 89.161, BD),
  a("RJH", "Rajshahi", "Bangladesh", "Shah Makhdum Airport", 24.437, 88.616, BD),
  a("SPD", "Saidpur", "Bangladesh", "Saidpur Airport", 25.759, 88.909, BD),
  a("BZL", "Barishal", "Bangladesh", "Barishal Airport", 22.801, 90.301, BD),
  a("CCU", "Kolkata", "India", "Netaji Subhas Chandra Bose International", 22.655, 88.447, "Asia/Kolkata", true),
  a("DEL", "Delhi", "India", "Indira Gandhi International", 28.556, 77.1, "Asia/Kolkata"),
  a("MAA", "Chennai", "India", "Chennai International", 12.99, 80.169, "Asia/Kolkata"),
  a("KTM", "Kathmandu", "Nepal", "Tribhuvan International", 27.697, 85.359, "Asia/Kathmandu", true),
  a("PBH", "Paro", "Bhutan", "Paro International", 27.403, 89.425, "Asia/Thimphu"),
  a("CMB", "Colombo", "Sri Lanka", "Bandaranaike International", 7.181, 79.884, "Asia/Colombo"),
  a("MLE", "Malé", "Maldives", "Velana International", 4.192, 73.529, "Indian/Maldives", true),
  a("BKK", "Bangkok", "Thailand", "Suvarnabhumi", 13.69, 100.75, "Asia/Bangkok", true),
  a("HKT", "Phuket", "Thailand", "Phuket International", 8.113, 98.317, "Asia/Bangkok"),
  a("KUL", "Kuala Lumpur", "Malaysia", "Kuala Lumpur International", 2.746, 101.71, "Asia/Kuala_Lumpur", true),
  a("SIN", "Singapore", "Singapore", "Changi", 1.364, 103.991, "Asia/Singapore", true),
  a("DPS", "Bali", "Indonesia", "I Gusti Ngurah Rai International", -8.748, 115.167, "Asia/Makassar", true),
  a("CAN", "Guangzhou", "China", "Baiyun International", 23.392, 113.299, "Asia/Shanghai"),
  a("NRT", "Tokyo", "Japan", "Narita International", 35.772, 140.393, "Asia/Tokyo"),
  a("DXB", "Dubai", "United Arab Emirates", "Dubai International", 25.253, 55.366, "Asia/Dubai", true),
  a("AUH", "Abu Dhabi", "United Arab Emirates", "Zayed International", 24.433, 54.651, "Asia/Dubai"),
  a("DOH", "Doha", "Qatar", "Hamad International", 25.273, 51.608, "Asia/Qatar"),
  a("JED", "Jeddah", "Saudi Arabia", "King Abdulaziz International", 21.68, 39.157, "Asia/Riyadh", true),
  a("MED", "Madinah", "Saudi Arabia", "Prince Mohammad bin Abdulaziz International", 24.553, 39.705, "Asia/Riyadh"),
  a("RUH", "Riyadh", "Saudi Arabia", "King Khalid International", 24.958, 46.699, "Asia/Riyadh"),
  a("CAI", "Cairo", "Egypt", "Cairo International", 30.122, 31.406, "Africa/Cairo"),
  a("IST", "Istanbul", "Türkiye", "Istanbul Airport", 41.275, 28.752, "Europe/Istanbul", true),
  a("LHR", "London", "United Kingdom", "Heathrow", 51.47, -0.454, "Europe/London", true),
  a("ZRH", "Zurich", "Switzerland", "Zurich Airport", 47.458, 8.548, "Europe/Zurich"),
  a("CDG", "Paris", "France", "Charles de Gaulle", 49.01, 2.548, "Europe/Paris"),
  a("JFK", "New York", "United States", "John F. Kennedy International", 40.64, -73.779, "America/New_York"),
  a("YYZ", "Toronto", "Canada", "Toronto Pearson International", 43.677, -79.631, "America/Toronto"),
];
const by = new Map(airports.map((x) => [x.code, x]));
export const airport = (code: string) => by.get(code) ?? airports[0];
export const isAirport = (code?: string | null): code is string => !!code && by.has(code);

export const km = (p: Airport, q: Airport) => {
  const r = Math.PI / 180, dLat = (q.lat - p.lat) * r, dLon = (q.lon - p.lon) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(p.lat * r) * Math.cos(q.lat * r) * Math.sin(dLon / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
};
export const flyMins = (d: number) => Math.round((d / 820) * 60 / 5) * 5 + 35;

const cache = new Map<string, number>(), clocks = new Map<string, Intl.DateTimeFormat>();
/** Minutes ahead of UTC at that place on that day, daylight saving included. */
export const offset = (tz: string, day: string) => {
  const k = tz + day;
  let v = cache.get(k);
  if (v === undefined) {
    if (!clocks.has(tz)) clocks.set(tz, new Intl.DateTimeFormat("en-US", { timeZone: tz, timeZoneName: "longOffset" }));
    const s = clocks.get(tz)!.formatToParts(new Date(day + "T12:00:00Z")).find((p) => p.type === "timeZoneName")!.value;
    const m = /([+-])(\d+):(\d+)/.exec(s);
    v = m ? (m[1] === "-" ? -1 : 1) * (+m[2] * 60 + +m[3]) : 0;
    cache.set(k, v);
  }
  return v;
};
