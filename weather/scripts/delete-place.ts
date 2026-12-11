import { exit } from 'node:process';
import { parseArgs } from 'node:util';
import { loadPlaces, placeLabel, savePlaces } from '../src/services/places.js';
import { createPrompter, fail, selectPlace, valueFor } from './cli.js';

const USAGE = `Delete a place from src/resources/places.json

Usage:
  npm run delete-place
      Asks which place, shows it, and asks you to confirm.

  npm run delete-place -- --name "Panathur" --state "Karnataka" --country "India" --yes

Options:
  --name        Name or alias of the place (required)
  --state       Only needed if the name exists in more than one state
  --country     Only needed if the name exists in more than one country
  -y, --yes     Delete without asking for confirmation (required when there is no terminal)
  -h, --help    Show this message
`;

const { values } = parseArgs({
    options: {
        name: { type: 'string' },
        state: { type: 'string' },
        country: { type: 'string' },
        yes: { type: 'boolean', short: 'y' },
        help: { type: 'boolean', short: 'h' }
    }
});

if (values.help) {
    console.log(USAGE);
    exit(0);
}

const prompter = createPrompter();

try {
    const name = await valueFor(prompter, 'name', 'Name of the place to delete', values.name, USAGE);
    const places = loadPlaces();
    const target = await selectPlace(prompter, places, name, values.state, values.country);
    const label = placeLabel(target);

    if (!values.yes) {
        if (!prompter.interactive) {
            fail('Pass --yes to delete without a confirmation prompt.');
        }
        const answer = (await prompter.ask(`Delete ${label}? (y/N)`)).toLowerCase();
        if (answer !== 'y' && answer !== 'yes') {
            console.log('Cancelled. Nothing was deleted.');
            exit(0);
        }
    }

    savePlaces(places.filter(place => place !== target));
    console.log(`Deleted ${label}.`);
    console.log('Next: run npm run validate-places, then commit src/resources/places.json and open a PR.');
} finally {
    prompter.close();
}
