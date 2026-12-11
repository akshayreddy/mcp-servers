import type { McpServer } from '@modelcontextprotocol/server';
import * as z from 'zod/v4';
import { WEATHER_CODE_DESCRIPTIONS, WeatherCode } from '../enums/weather-code.js';
import { GeoCoordinate } from '../services/geo-coordinate.js';
import type { ForecastResponse, GeocodingResponse } from '../interfaces/open-meteo.js';

const GEOCODING_API = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_API = 'https://api.open-meteo.com/v1/forecast';

/** Local time of the hour with the lowest or highest temperature, e.g. "2:00 PM". */
function hourOfExtreme(hourly: ForecastResponse['hourly'], pick: 'min' | 'max'): string {
    const temps = hourly.temperature_2m;
    let idx = 0;
    for (let i = 1; i < temps.length; i++) {
        const t = temps[i] as number;
        const best = temps[idx] as number;
        if (pick === 'max' ? t > best : t < best) idx = i;
    }
    // time looks like "2026-12-09T14:00"
    const hour24 = Number((hourly.time[idx] ?? '').slice(11, 13));
    const minutes = (hourly.time[idx] ?? '').slice(14, 16) || '00';
    const suffix = hour24 >= 12 ? 'PM' : 'AM';
    const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
    return `${hour12}:${minutes} ${suffix}`;
}

export function registerWeatherCheck(server: McpServer): void {
    server.registerTool(
        'weather-check',
        {
            description:
                "Get the current weather and today's forecast, using Open-Meteo. " +
                'Pass a place name (places in the local list are resolved offline, others are looked up online; ' +
                'add the state or country if the name is ambiguous, e.g. "Springfield, Illinois"), ' +
                'or pass latitude and longitude for an exact spot. If both are given, the coordinates are used.',
            inputSchema: z.object({
                location: z.string().min(1).optional().describe('Place name, e.g. Panathur, Koramangala or Hosur. Also used as the label when coordinates are given.'),
                latitude: z.number().min(-90).max(90).optional().describe('Latitude in decimal degrees, e.g. 12.9'),
                longitude: z.number().min(-180).max(180).optional().describe('Longitude in decimal degrees, e.g. 77.7')
            })
        },
        async ({ location, latitude, longitude }) => {
            let lat: number;
            let lon: number;
            let placeName: string;

            if (latitude !== undefined && longitude !== undefined) {
                // 1. Coordinates given: nothing to look up
                lat = latitude;
                lon = longitude;
                placeName = location ?? `${latitude}, ${longitude}`;
            } else if (location) {
                const local = GeoCoordinate.find(location);

                if (local.status === 'ambiguous') {
                    // Same name exists in several states/countries
                    const options = local.matches.map(m => m.label).join('; ');
                    return {
                        content: [
                            {
                                type: 'text',
                                text: `"${location}" matches more than one place: ${options}. Add the state or country, e.g. "${location}, ${local.matches[0]?.state}".`
                            }
                        ],
                        isError: true
                    };
                }

                if (local.status === 'found') {
                    // 2. Found in src/resources/places.json (no network call)
                    lat = local.place.latitude;
                    lon = local.place.longitude;
                    placeName = local.place.label;
                } else {
                    // 3. Not in the local list: try Open-Meteo geocoding
                    const geoParams = new URLSearchParams({ name: location, count: '1', language: 'en', format: 'json' });
                    const geoRes = await fetch(`${GEOCODING_API}?${geoParams}`);
                    if (!geoRes.ok) {
                        return { content: [{ type: 'text', text: `Geocoding error: HTTP ${geoRes.status}` }], isError: true };
                    }
                    const place = ((await geoRes.json()) as GeocodingResponse).results?.[0];
                    if (!place) {
                        // 4. Nothing found anywhere: ask for coordinates, or point to adding the place
                        return {
                            content: [
                                {
                                    type: 'text',
                                    text:
                                        `I couldn't find "${location}". You can either:\n` +
                                        '1. Give me its latitude and longitude, or\n' +
                                        '2. Add it as a new place so it is found next time: use the places-guide tool (topic "add") ' +
                                        'for step-by-step instructions, or run `npm run add-place` in the weather folder.'
                                }
                            ],
                            isError: true
                        };
                    }
                    lat = place.latitude;
                    lon = place.longitude;
                    placeName = [place.name, place.admin1, place.country].filter(Boolean).join(', ');
                }
            } else {
                return {
                    content: [{ type: 'text', text: 'Provide either a location name, or both latitude and longitude.' }],
                    isError: true
                };
            }

            // Coordinates -> current conditions + today's forecast
            const forecastParams = new URLSearchParams({
                latitude: String(lat),
                longitude: String(lon),
                current: 'temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,weather_code,wind_speed_10m',
                daily: 'temperature_2m_max,temperature_2m_min,precipitation_probability_max',
                hourly: 'temperature_2m',
                forecast_days: '1',
                timezone: 'auto'
            });
            const res = await fetch(`${FORECAST_API}?${forecastParams}`);
            if (!res.ok) {
                return { content: [{ type: 'text', text: `Open-Meteo API error: HTTP ${res.status}` }], isError: true };
            }
            const { current, current_units, daily, daily_units, hourly } = (await res.json()) as ForecastResponse;

            const condition = WEATHER_CODE_DESCRIPTIONS[current.weather_code as WeatherCode] ?? `Unknown (code ${current.weather_code})`;
            const lowTime = hourOfExtreme(hourly, 'min');
            const highTime = hourOfExtreme(hourly, 'max');

            const lines = [
                placeName,
                `Now: ${condition}, ${current.temperature_2m}${current_units.temperature_2m} (feels like ${current.apparent_temperature}${current_units.apparent_temperature})`,
                `Humidity: ${current.relative_humidity_2m}${current_units.relative_humidity_2m} | Wind: ${current.wind_speed_10m} ${current_units.wind_speed_10m} | Precipitation: ${current.precipitation} ${current_units.precipitation}`,
                `Today: Low ${daily.temperature_2m_min[0]}${daily_units.temperature_2m_max} at ${lowTime}, High ${daily.temperature_2m_max[0]}${daily_units.temperature_2m_max} at ${highTime}`,
                `Rain: chance up to ${daily.precipitation_probability_max[0]}${daily_units.precipitation_probability_max}`
            ];
            return { content: [{ type: 'text', text: lines.join('\n') }] };
        }
    );
}
