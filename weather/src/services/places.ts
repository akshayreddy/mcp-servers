import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as z from 'zod/v4';
import { Zone } from '../enums/zone.js';

/** src/resources, found relative to this file so it works from any working directory. */
export const RESOURCE_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '../resources');
export const PLACES_FILE = join(RESOURCE_DIR, 'places.json');
export const DOCS_DIR = join(RESOURCE_DIR, 'docs');

/** Trimmed, lowercase, non-empty text. Everything in places.json is stored lowercase. */
const lowercaseText = () => z.string().trim().toLowerCase().min(1);

export const PlaceSchema = z.strictObject({
    name: lowercaseText(),
    state: lowercaseText(),
    country: lowercaseText(),
    /** Optional: which part of a big city, e.g. "east" for Whitefield in Bengaluru. */
    zone: z.enum(Zone).optional(),
    latitude: z.number().min(-90).max(90),
    longitude: z.number().min(-180).max(180),
    /** Other names people type for this place. */
    aliases: z.array(lowercaseText()).optional()
});

export const PlacesSchema = z.array(PlaceSchema);

export type Place = z.infer<typeof PlaceSchema>;

/** Turn "  Panathur. " into "panathur" so lookups are forgiving. */
export function normalize(text: string): string {
    return text
        .toLowerCase()
        .replace(/[.,]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

/** Every normalized name a place can be found by (its name plus aliases). */
export function placeKeys(place: Place): Set<string> {
    return new Set([place.name, ...(place.aliases ?? [])].map(normalize));
}

/**
 * Lowercase text -> text for people: "koramangala" -> "Koramangala".
 * Short words with no vowels are treated as abbreviations: "btm layout" -> "BTM Layout".
 */
export function toDisplayName(text: string): string {
    return text.replace(/[^\s-]+/g, word => {
        if (/^[^aeiou]{1,4}$/i.test(word) && /^[a-z]+$/i.test(word)) return word.toUpperCase();
        return word.charAt(0).toUpperCase() + word.slice(1);
    });
}

/** "panathur" in "karnataka", "india" -> "Panathur, Karnataka, India" */
export function placeLabel(place: Place): string {
    return `${toDisplayName(place.name)}, ${toDisplayName(place.state)}, ${toDisplayName(place.country)}`;
}

/**
 * Returns a list of problems (empty = fine).
 * The same name may exist in different states/countries, but not twice in the same one.
 */
export function validatePlaces(places: Place[]): string[] {
    const errors: string[] = [];
    const seen = new Map<string, string>();
    for (const place of places) {
        const region = `${normalize(place.state)}|${normalize(place.country)}`;
        for (const key of placeKeys(place)) {
            const id = `${key}|${region}`;
            const other = seen.get(id);
            if (other) {
                errors.push(`"${key}" in ${place.state}, ${place.country} is used by both "${other}" and "${place.name}"`);
            } else {
                seen.set(id, place.name);
            }
        }
    }
    return errors;
}

/**
 * Checks the raw JSON (before the schema lowercases anything) and reports text that isn't lowercase.
 * The schema lowercases on load so lookups still work, but the file itself should be lowercase.
 */
export function findNonLowercase(raw: unknown): string[] {
    const problems: string[] = [];
    if (!Array.isArray(raw)) return problems;

    raw.forEach((entry: unknown, index) => {
        if (typeof entry !== 'object' || entry === null) return;
        const record = entry as Record<string, unknown>;
        const who = typeof record.name === 'string' ? record.name : `entry ${index + 1}`;

        for (const field of ['name', 'state', 'country'] as const) {
            const value = record[field];
            if (typeof value === 'string' && value !== value.toLowerCase()) {
                problems.push(`"${who}": ${field} must be lowercase, got "${value}"`);
            }
        }
        if (Array.isArray(record.aliases)) {
            for (const alias of record.aliases) {
                if (typeof alias === 'string' && alias !== alias.toLowerCase()) {
                    problems.push(`"${who}": alias must be lowercase, got "${alias}"`);
                }
            }
        }
    });
    return problems;
}

/** Reads and validates the file. Throws if the JSON doesn't match the schema. */
export function loadPlaces(): Place[] {
    const raw: unknown = JSON.parse(readFileSync(PLACES_FILE, 'utf8'));
    return PlacesSchema.parse(raw);
}

function formatPlace(place: Place): string {
    const json = (value: unknown) => JSON.stringify(value);
    const fields = [`"name": ${json(place.name)}`, `"state": ${json(place.state)}`, `"country": ${json(place.country)}`];
    if (place.zone) fields.push(`"zone": ${json(place.zone)}`);
    fields.push(`"latitude": ${place.latitude}`, `"longitude": ${place.longitude}`);
    if (place.aliases && place.aliases.length > 0) {
        fields.push(`"aliases": [${place.aliases.map(a => json(a)).join(', ')}]`);
    }
    return `  {\n${fields.map(f => `    ${f}`).join(',\n')}\n  }`;
}

/** Writes the file sorted by country, state, name, in the same layout as the existing file. */
export function savePlaces(places: Place[]): void {
    const sorted = [...places].sort(
        (a, b) => a.country.localeCompare(b.country) || a.state.localeCompare(b.state) || a.name.localeCompare(b.name)
    );
    writeFileSync(PLACES_FILE, `[\n${sorted.map(formatPlace).join(',\n')}\n]\n`, 'utf8');
}
