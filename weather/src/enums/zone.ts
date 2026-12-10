/** Which part of a big city a place is in. Optional on a place. */
export enum Zone {
    North = 'north',
    South = 'south',
    East = 'east',
    West = 'west',
    Center = 'center'
}

/** All zone values as plain strings, e.g. for help text. */
export const ZONE_VALUES: string[] = Object.values(Zone);
