import { readFileSync } from 'node:fs';
import { exit } from 'node:process';
import * as z from 'zod/v4';
import { PLACES_FILE, PlacesSchema, findNonLowercase, validatePlaces } from '../src/services/places.js';

let raw: unknown;
try {
    raw = JSON.parse(readFileSync(PLACES_FILE, 'utf8'));
} catch (error) {
    console.error(`Could not read ${PLACES_FILE}: ${error instanceof Error ? error.message : String(error)}`);
    exit(1);
}

const parsed = PlacesSchema.safeParse(raw);
if (!parsed.success) {
    console.error(`places.json has invalid entries:\n${z.prettifyError(parsed.error)}`);
    exit(1);
}

const problems = [...findNonLowercase(raw), ...validatePlaces(parsed.data)];
if (problems.length > 0) {
    console.error(`places.json has problems:\n${problems.map(p => `  - ${p}`).join('\n')}`);
    exit(1);
}

console.log(`OK: ${parsed.data.length} places`);
