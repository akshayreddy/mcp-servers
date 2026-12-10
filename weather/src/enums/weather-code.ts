/**
 * WMO weather interpretation codes, as returned by Open-Meteo
 * in the `weather_code` field (current, hourly and daily).
 * Reference: https://open-meteo.com/en/docs
 */
export enum WeatherCode {
    // Clear / cloud cover
    ClearSky = 0,
    MainlyClear = 1,
    PartlyCloudy = 2,
    Overcast = 3,

    // Fog
    Fog = 45,
    DepositingRimeFog = 48,

    // Drizzle
    DrizzleLight = 51,
    DrizzleModerate = 53,
    DrizzleDense = 55,
    FreezingDrizzleLight = 56,
    FreezingDrizzleDense = 57,

    // Rain
    RainSlight = 61,
    RainModerate = 63,
    RainHeavy = 65,
    FreezingRainLight = 66,
    FreezingRainHeavy = 67,

    // Snow
    SnowFallSlight = 71,
    SnowFallModerate = 73,
    SnowFallHeavy = 75,
    SnowGrains = 77,

    // Rain showers
    RainShowersSlight = 80,
    RainShowersModerate = 81,
    RainShowersViolent = 82,

    // Snow showers
    SnowShowersSlight = 85,
    SnowShowersHeavy = 86,

    // Thunderstorm
    Thunderstorm = 95,
    ThunderstormWithSlightHail = 96,
    ThunderstormWithHeavyHail = 99,
}

/** Human-readable text for each weather code. */
export const WEATHER_CODE_DESCRIPTIONS: Record<WeatherCode, string> = {
    [WeatherCode.ClearSky]: 'Clear sky',
    [WeatherCode.MainlyClear]: 'Mainly clear',
    [WeatherCode.PartlyCloudy]: 'Partly cloudy',
    [WeatherCode.Overcast]: 'Overcast',

    [WeatherCode.Fog]: 'Fog',
    [WeatherCode.DepositingRimeFog]: 'Depositing rime fog',

    [WeatherCode.DrizzleLight]: 'Light drizzle',
    [WeatherCode.DrizzleModerate]: 'Moderate drizzle',
    [WeatherCode.DrizzleDense]: 'Dense drizzle',
    [WeatherCode.FreezingDrizzleLight]: 'Light freezing drizzle',
    [WeatherCode.FreezingDrizzleDense]: 'Dense freezing drizzle',

    [WeatherCode.RainSlight]: 'Slight rain',
    [WeatherCode.RainModerate]: 'Moderate rain',
    [WeatherCode.RainHeavy]: 'Heavy rain',
    [WeatherCode.FreezingRainLight]: 'Light freezing rain',
    [WeatherCode.FreezingRainHeavy]: 'Heavy freezing rain',

    [WeatherCode.SnowFallSlight]: 'Slight snow fall',
    [WeatherCode.SnowFallModerate]: 'Moderate snow fall',
    [WeatherCode.SnowFallHeavy]: 'Heavy snow fall',
    [WeatherCode.SnowGrains]: 'Snow grains',

    [WeatherCode.RainShowersSlight]: 'Slight rain showers',
    [WeatherCode.RainShowersModerate]: 'Moderate rain showers',
    [WeatherCode.RainShowersViolent]: 'Violent rain showers',

    [WeatherCode.SnowShowersSlight]: 'Slight snow showers',
    [WeatherCode.SnowShowersHeavy]: 'Heavy snow showers',

    [WeatherCode.Thunderstorm]: 'Thunderstorm',
    [WeatherCode.ThunderstormWithSlightHail]: 'Thunderstorm with slight hail',
    [WeatherCode.ThunderstormWithHeavyHail]: 'Thunderstorm with heavy hail',
};
