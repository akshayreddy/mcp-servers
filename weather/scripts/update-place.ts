import { exit } from 'node:process';
import { parseArgs } from 'node:util';
import * as z from 'zod/v4';
import { ZONE_VALUES } from '../src/enums/zone.js';
import { PlaceSchema, loadPlaces, placeLabel, savePlaces, validatePlaces, type Place } from '../src/services/places.js';
import { createPrompter, fail, selectPlace, splitList, toNumber, valueFor } from './cli.js';

const USAGE = `Update a place in src/resources/places.json

Usage:
  npm run update-place
      Asks which place, then shows each current value. Press Enter to keep it.

  npm run update-place -- --name "Panathur" --latitude 12.9365 --longitude 77.7145

Find the place:
  --name          Name or alias of the place (required)
  --state         Only needed if the name exists in more than one state
  --country       Only needed if the name exists in more than one country

Change it (all optional):
  --new-name      New name
  --new-state     New state
  --new-country   New country
  --zone          ${ZONE_VALUES.join(', ')}, or "none" to remove it
  --latitude      Decimal degrees, -90 to 90
  --longitude     Decimal degrees, -180 to 180
  --aliases       Comma separated list that REPLACES the current aliases, or "none" to remove them
  -h, --help      Show this message
`;

const { values } = parseArgs({
    options: {
        name: { type: 'string' },
        state: { type: 'string' },
        country: { type: 'string' },
        'new-name': { type: 'string' },
        'new-state': { type: 'string' },
        'new-country': { type: 'string' },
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
    const name = await valueFor(prompter, 'name', 'Name of the place to update', values.name, USAGE);
    const places = loadPlaces();
    const target = await selectPlace(prompter, places, name, values.state, values.country);

    const changeFlags = [
        values['new-name'],
        values['new-state'],
        values['new-country'],
        values.zone,
        values.latitude,
        values.longitude,
        values.aliases
    ];
    const hasChangeFlags = changeFlags.some(flag => flag !== undefined);
    if (!hasChangeFlags && !prompter.interactive) {
        fail(`Nothing to change. Pass at least one change option.\n\n${USAGE}`);
    }

    if (!hasChangeFlags) console.log(`\nUpdating ${placeLabel(target)}. Press Enter to keep a value.`);

    /** Flag if given; otherwise the current value (flag mode) or whatever the user types (interactive mode). */
    async function field(given: string | undefined, label: string, current: string): Promise<string> {
        if (given !== undefined) return given.trim();
        if (hasChangeFlags) return current;
        return prompter.ask(label, current);
    }

    const newName = await field(values['new-name'], 'Name', target.name);
    const newState = await field(values['new-state'], 'State', target.state);
    const newCountry = await field(values['new-country'], 'Country', target.country);
    const newZone = await field(values.zone, `Zone (${ZONE_VALUES.join(', ')}; "none" to remove)`, target.zone ?? '');
    const newLatitude = await field(values.latitude, 'Latitude', String(target.latitude));
    const newLongitude = await field(values.longitude, 'Longitude', String(target.longitude));
    const newAliases = await field(values.aliases, 'Aliases (comma separated; "none" to remove)', (target.aliases ?? []).join(', '));

    const zoneText = newZone.toLowerCase();
    const aliasList = newAliases.toLowerCase() === 'none' ? [] : splitList(newAliases);

    const parsed = PlaceSchema.safeParse({
        name: newName,
        state: newState,
        country: newCountry,
        zone: zoneText === '' || zoneText === 'none' ? undefined : zoneText,
        latitude: toNumber(newLatitude),
        longitude: toNumber(newLongitude),
        aliases: aliasList.length > 0 ? aliasList : undefined
    });
    if (!parsed.success) {
        fail(`\nThose changes aren't valid:\n${z.prettifyError(parsed.error)}`);
    }

    // Show what changed
    const fieldsToCompare = ['name', 'state', 'country', 'zone', 'latitude', 'longitude', 'aliases'] as const;
    const changes = fieldsToCompare
        .filter(key => JSON.stringify(target[key]) !== JSON.stringify(parsed.data[key]))
        .map(key => `  ${key}: ${JSON.stringify(target[key]) ?? '(none)'} -> ${JSON.stringify(parsed.data[key]) ?? '(none)'}`);
    if (changes.length === 0) {
        console.log('\nNothing changed.');
        exit(0);
    }

    const updated: Place[] = places.map(place => (place === target ? parsed.data : place));
    const problems = validatePlaces(updated);
    if (problems.length > 0) {
        fail(`\nCan't apply those changes:\n${problems.map(p => `  - ${p}`).join('\n')}`);
    }

    savePlaces(updated);
    console.log(`\nUpdated ${placeLabel(parsed.data)}:\n${changes.join('\n')}`);
    console.log('Next: run npm run validate-places, then commit src/resources/places.json and open a PR.');
} finally {
    prompter.close();
}
