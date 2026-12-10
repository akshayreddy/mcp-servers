/** Response from Open-Meteo's geocoding API (place name -> coordinates). */
export interface GeocodingResponse {
    results?: {
        name: string;
        admin1?: string;
        country?: string;
        latitude: number;
        longitude: number;
    }[];
}

/** Response from Open-Meteo's forecast API (current + daily + hourly). */
export interface ForecastResponse {
    current_units: {
        temperature_2m: string;
        apparent_temperature: string;
        relative_humidity_2m: string;
        precipitation: string;
        wind_speed_10m: string;
    };
    current: {
        temperature_2m: number;
        apparent_temperature: number;
        relative_humidity_2m: number;
        precipitation: number;
        wind_speed_10m: number;
        weather_code: number;
    };
    daily_units: {
        temperature_2m_max: string;
        precipitation_probability_max: string;
    };
    daily: {
        temperature_2m_max: number[];
        temperature_2m_min: number[];
        precipitation_probability_max: number[];
    };
    hourly: {
        /** Local time, e.g. "2026-12-09T14:00" */
        time: string[];
        temperature_2m: number[];
    };
}
