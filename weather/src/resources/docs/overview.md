# Places: overview

The weather tools find places by name in a local list, `src/resources/places.json`, before falling back to an online lookup. Anyone can add places to that list with a pull request.

## What a place looks like

| Field | Required | Notes |
| --- | --- | --- |
| `name` | yes | The place name, e.g. `panathur` |
| `state` | yes | State, province or region, e.g. `karnataka` |
| `country` | yes | Country, e.g. `india` |
| `zone` | no | For big cities only: `north`, `south`, `east`, `west` or `center` |
| `latitude` | yes | Decimal degrees, -90 to 90 |
| `longitude` | yes | Decimal degrees, -180 to 180 |
| `aliases` | no | Other names people type, e.g. `["bangalore", "blr"]` |

## Rules

- All text is stored in lowercase. The scripts lowercase what you type for you.
- A name or alias can only be used once within the same state and country. The same name in a different state or country is fine (for example, two different "springfield" entries).
- Coordinates only need to be accurate to a few kilometres, because the weather data is about 9-11 km per grid cell in most places. Check them on a map before submitting.

## Where things live

- Data: `src/resources/places.json`
- Scripts (run from the `weather` folder): `npm run add-place`, `npm run update-place`, `npm run delete-place`, `npm run validate-places`

## Contribution flow

1. Create a branch.
2. Run the add, update or delete script (see the guide for each).
3. Run `npm run validate-places` and fix anything it reports.
4. Commit only `src/resources/places.json`.
5. Open a pull request, and say where you got the coordinates from.
