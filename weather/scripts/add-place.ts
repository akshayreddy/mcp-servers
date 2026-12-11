import { exit } from 'node:process';
import { parseArgs } from 'node:util';
import * as z from 'zod/v4';
import { ZONE_VALUES } from '../src/enums/zone.js';
import { PlaceSchema, loadPlaces, placeLabel, savePlaces, validatePlaces } from '../src/services/places.js';
import { createPrompter, fail, splitList, toNumber, valueFor } from './cli.js';

const USAGE = `Add a place to src/resources/places.json

Usage:
  npm run add-place
      Asks for each value.

  npm run add-place -- --name "Panathur" --state "Karnataka" --country "India" \\
      --zone east --latitude 12.936 --longitude 77.714 --aliases "panathur road, pntr"

Options:
  --name        Place name (required)
  --state       State, province or region (required)
  --country     Country (required)
  --zone        ${ZONE_VALUES.join(', ')} (optional, for big cities)
  --latitude    Decimal degrees, -90 to 90 (required)
  --longitude   Decimal degrees, -180 to 180 (required)
  --aliases     Other names for the place, comma separated (optional)
  -h, --help    Show this message

Text is stored in lowercase automatically.
`;

const { values } = parseArgs({
    options: {
        name: { type: 'string' },
        state: { type: 'string' },
        country: { type: 'string' },
        zone: { type: 'string' },
        latitude: { type: 'string' },
        longitude: { type: 'string' },
        aliases: { type: 'string' },
        help: { type: 'boolean', short: 'h' }
    }
});

if (values.help) {
    console.log(USAGE);
    exit(0);
}

const prompter = createPrompter();

try {
    const name = await valueFor(prompter, 'name', 'Place name', values.name, USAGE);
    const state = await valueFor(prompter, 'state', 'State / province', values.state, USAGE);
    const country = await valueFor(prompter, 'country', 'Country', values.country, USAGE);
    const zone = await valueFor(prompter, 'zone', `Zone: ${ZONE_VALUES.join(', ')} (optional)`, values.zone, USAGE, true);
    const latitude = await valueFor(prompter, 'latitude', 'Latitude (e.g. 12.936)', values.latitude, USAGE);
    const longitude = await valueFor(prompter, 'longitude', 'Longitude (e.g. 77.714)', values.longitude, USAGE);
    const aliasText = await valueFor(prompter, 'aliases', 'Aliases, comma separated (optional)', values.aliases, USAGE, true);

    const aliases = splitList(aliasText);

    const parsed = PlaceSchema.safeParse({
        name,
        state,
        country,
        zone: zone === '' ? undefined : zone.toLowerCase(),
        latitude: toNumber(latitude),
        longitude: toNumber(longitude),
        aliases: aliases.length > 0 ? aliases : undefined
    });
    if (!parsed.success) {
        fail(`\nThat place isn't valid:\n${z.prettifyError(parsed.error)}`);
    }

    const updated = [...loadPlaces(), parsed.data];
    const problems = validatePlaces(updated);
    if (problems.length > 0) {
        fail(`\nCan't add it:\n${problems.map(p => `  - ${p}`).join('\n')}`);
    }

    savePlaces(updated);
    console.log(`\nAdded ${placeLabel(parsed.data)}.`);
    console.log('Next: check the coordinates on a map, run npm run validate-places, then commit src/resources/places.json and open a PR.');
} finally {
    prompter.close();
}
