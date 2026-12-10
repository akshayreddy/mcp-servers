import { exit, stdin, stdout } from 'node:process';
import { createInterface } from 'node:readline/promises';
import { normalize, placeKeys, placeLabel, type Place } from '../src/services/places.js';

export interface Prompter {
    /** True when there is a terminal to ask questions in. */
    interactive: boolean;
    /** Asks a question. Pressing Enter returns `current` (if given). */
    ask(label: string, current?: string): Promise<string>;
    close(): void;
}

export function createPrompter(): Prompter {
    const rl = stdin.isTTY ? createInterface({ input: stdin, output: stdout }) : undefined;
    return {
        interactive: rl !== undefined,
        async ask(label, current) {
            if (!rl) return current ?? '';
            const prompt = current !== undefined && current !== '' ? `${label} [${current}]: ` : `${label}: `;
            const answer = (await rl.question(prompt)).trim();
            return answer === '' ? (current ?? '') : answer;
        },
        close() {
            rl?.close();
        }
    };
}

export function fail(message: string): never {
    console.error(message);
    exit(1);
}

/** Use the flag if given, otherwise ask (or fail when there's no terminal to ask in). */
export async function valueFor(
    prompter: Prompter,
    flag: string,
    label: string,
    given: string | undefined,
    usage: string,
    optional = false
): Promise<string> {
    if (given !== undefined) return given.trim();
    if (!prompter.interactive) {
        if (optional) return '';
        fail(`Missing --${flag}\n\n${usage}`);
    }
    return prompter.ask(label);
}

export function toNumber(text: string): number {
    return text === '' ? Number.NaN : Number(text);
}

export function splitList(text: string): string[] {
    return text
        .split(',')
        .map(item => item.trim())
        .filter(Boolean);
}

/** Places whose name or alias matches, optionally narrowed by state and country. */
export function findMatches(places: Place[], name: string, state?: string, country?: string): Place[] {
    const key = normalize(name);
    return places.filter(
        place =>
            placeKeys(place).has(key) &&
            (!state || normalize(place.state) === normalize(state)) &&
            (!country || normalize(place.country) === normalize(country))
    );
}

/** Finds exactly one place, asking which one when the name is ambiguous. */
export async function selectPlace(prompter: Prompter, places: Place[], name: string, state?: string, country?: string): Promise<Place> {
    const matches = findMatches(places, name, state, country);
    if (matches.length === 0) fail(`No place called "${name}" found in places.json.`);
    if (matches.length === 1) return matches[0] as Place;

    const list = matches.map((place, i) => `  ${i + 1}. ${placeLabel(place)}`).join('\n');
    if (!prompter.interactive) {
        fail(`"${name}" matches more than one place:\n${list}\nAdd --state and/or --country.`);
    }
    console.log(`"${name}" matches more than one place:\n${list}`);
    const choice = Number(await prompter.ask('Which one? (number)'));
    const chosen = matches[choice - 1];
    if (!chosen) fail('Not a valid choice.');
    return chosen;
}
