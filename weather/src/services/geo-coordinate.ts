import type { FindResult, ResolvedPlace } from '../interfaces/place.js';
import { loadPlaces, normalize, placeKeys, placeLabel, toDisplayName, type Place } from './places.js';

function toResolved(place: Place): ResolvedPlace {
    return {
        name: toDisplayName(place.name),
        state: toDisplayName(place.state),
        country: toDisplayName(place.country),
        zone: place.zone,
        latitude: place.latitude,
        longitude: place.longitude,
        label: placeLabel(place)
    };
}

/**
 * Words that can follow the place name to narrow it down: its state, its country,
 * and the names/aliases of other places in the same state and country
 * (so "Panathur, Bangalore" works because Bengaluru is in the same state).
 */
function regionTerms(all: Place[], place: Place): Set<string> {
    const terms = new Set([normalize(place.state), normalize(place.country)]);
    for (const other of all) {
        if (normalize(other.state) === normalize(place.state) && normalize(other.country) === normalize(place.country)) {
            for (const key of placeKeys(other)) terms.add(key);
        }
    }
    return terms;
}

/**
 * Local place-name -> coordinates lookup from src/resources/places.json, with no network calls.
 * The file is read on every call, so newly added places work without restarting the server.
 *
 * Accepts "Panathur", or a name with qualifiers such as "Springfield, Illinois".
 */
export class GeoCoordinate {
    static find(query: string): FindResult {
        const [nameKey, ...qualifiers] = query.split(',').map(normalize).filter(Boolean);
        if (!nameKey) return { status: 'not-found' };

        const all = loadPlaces();
        let matches = all.filter(place => placeKeys(place).has(nameKey));

        if (matches.length > 0 && qualifiers.length > 0) {
            matches = matches.filter(place => {
                const terms = regionTerms(all, place);
                return qualifiers.every(q => terms.has(q));
            });
        }

        if (matches.length === 0) return { status: 'not-found' };
        if (matches.length > 1) return { status: 'ambiguous', matches: matches.map(toResolved) };
        return { status: 'found', place: toResolved(matches[0] as Place) };
    }
}
