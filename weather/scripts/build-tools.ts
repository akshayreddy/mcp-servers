import { cpSync, rmSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { argv, exit } from 'node:process';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const command = argv[2];

if (command === 'clean') {
    // Start every build from an empty dist/ so deleted files don't linger
    rmSync(resolve(root, 'dist'), { recursive: true, force: true });
    console.log('Removed dist/');
} else if (command === 'copy-resources') {
    // tsc only compiles .ts files, so places.json and the docs are copied separately
    cpSync(resolve(root, 'src/resources'), resolve(root, 'dist/resources'), { recursive: true });
    console.log('Copied src/resources -> dist/resources');
} else {
    console.error('Usage: tsx scripts/build-tools.ts <clean|copy-resources>');
    exit(1);
}
