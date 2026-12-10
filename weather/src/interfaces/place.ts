import type { Zone } from '../enums/zone.js';

/** A place found in the local list, with text ready to show to people. */
export interface ResolvedPlace {
    /** Display name, e.g. "Panathur" (places.json stores it lowercase) */
    name: string;
    state: string;
    country: string;
    zone?: Zone | undefined;
    latitude: number;
    longitude: number;
    /** Display label, e.g. "Panathur, Karnataka, India" */
    label: string;
}

export type FindResult =
    | { status: 'found'; place: ResolvedPlace }
    /** The name exists in more than one state/country: ask the user to be more specific. */
    | { status: 'ambiguous'; matches: ResolvedPlace[] }
    | { status: 'not-found' };
