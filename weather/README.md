# Weather MCP Server

An [MCP](https://modelcontextprotocol.io) server that gives your AI assistant the current weather and today's forecast for any place, using the free [Open-Meteo](https://open-meteo.com) API. It runs on your own machine over stdio, with no API key needed.

Places in a built-in list are found instantly and offline. Anything else is looked up online. You can add your own places by pull request.

## Requirements

- Node.js 20 or later

## Install

Add this to your MCP client's config. For Claude Desktop, that's `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "weather": {
      "command": "npx",
      "args": ["-y", "@akshayreddy/weather-mcp-server"]
    }
  }
}
```

For Claude Code:

```
claude mcp add weather -- npx -y @akshayreddy/weather-mcp-server
```

For VS Code, add this to `.vscode/mcp.json` (or run `code --add-mcp '{"name":"weather","command":"npx","args":["-y","@akshayreddy/weather-mcp-server"]}'`):

```json
{
  "servers": {
    "weather": {
      "command": "npx",
      "args": ["-y", "@akshayreddy/weather-mcp-server"]
    }
  }
}
```

Restart the client afterwards.

## Tools

### `weather-check`

Current conditions and today's forecast for a place.

| Input | Required | Notes |
| --- | --- | --- |
| `location` | one of these | A place name, e.g. `Panathur` or `Koramangala`. If a name exists in several places, add the state or country: `Springfield, Illinois`. |
| `latitude`, `longitude` | one of these | Decimal degrees. If both are given, they are used instead of looking up the name. |

It returns the place, the current conditions (temperature, feels-like, humidity, wind, rain), today's low and high with the time of each, and the chance of rain.

Example (illustrative):

```
Panathur, Karnataka, India
Now: Partly cloudy, 27.4°C (feels like 29°C)
Humidity: 60% | Wind: 12 km/h | Precipitation: 0 mm
Today: Low 19.1°C at 6:00 AM, High 30.2°C at 2:00 PM
Rain: chance up to 10%
```

How a place name is resolved:

1. Latitude and longitude, if you pass them.
2. The local places list (`src/resources/places.json`), with no network call.
3. Open-Meteo's online place search.
4. If nothing is found, the tool asks for coordinates, or points to how to add the place.

### `places-guide`

Step-by-step instructions for adding, updating or deleting a place in the list. Takes an optional `topic`: `all` (default), `overview`, `add`, `update` or `delete`.

## Adding places

The list lives in [`src/resources/places.json`](src/resources/places.json). Each place has a name, state, country, coordinates, and optionally a `zone` (`north`, `south`, `east`, `west` or `center`, for big cities) and aliases. All text is lowercase.

From a clone of this repository, in the `weather` folder:

```
npm install
npm run add-place        # add a place (asks for each value, or use flags)
npm run update-place     # change a place
npm run delete-place     # remove a place
npm run validate-places  # check the whole file
```

Then commit only `src/resources/places.json` and open a pull request, saying where you got the coordinates. Coordinates only need to be right to within a few kilometres. The `places-guide` tool, or the files in [`src/resources/docs`](src/resources/docs), have the full steps.

## Development

```
npm install
npm run dev     # run from source (waits for an MCP client on stdio)
npm run build   # compile to dist/ and copy places.json and the docs
npm start       # run the compiled server
```

To try it interactively, use the [MCP Inspector](https://github.com/modelcontextprotocol/inspector):

```
npx @modelcontextprotocol/inspector tsx src/index.ts
```

Project layout:

```
scripts/        add-place, update-place, delete-place, validate-places, build helpers
src/
  enums/        WeatherCode, Zone
  interfaces/   Open-Meteo response types, place types
  resources/    places.json and the docs served by places-guide
  services/     places (load, validate, save) and geo-coordinate (name lookup)
  tools/        one file per MCP tool
  index.ts      creates the server and registers the tools
```

## Data and limits

Weather data comes from [Open-Meteo](https://open-meteo.com) (CC BY 4.0). Their free API is meant for non-commercial use and has daily limits, so see their [terms](https://open-meteo.com/en/terms) before using this at scale. In India the underlying weather models have a resolution of roughly 9 to 11 km, so nearby neighbourhoods will show very similar forecasts.

## License

ISC
