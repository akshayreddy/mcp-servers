import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { McpServer } from '@modelcontextprotocol/server';
import * as z from 'zod/v4';
import { DOCS_DIR } from '../services/places.js';

/** Which markdown file in src/resources/docs answers each topic. */
const DOC_FILES = {
    overview: 'overview.md',
    add: 'add-place.md',
    update: 'update-place.md',
    delete: 'delete-place.md'
} as const;

export function registerPlacesGuide(server: McpServer): void {
    server.registerTool(
        'places-guide',
        {
            description:
                'Step-by-step documentation for developers on how to add, update or delete a place ' +
                'in the local places list (src/resources/places.json), including the npm scripts to use and how to open a PR.',
            inputSchema: z.object({
                topic: z
                    .enum(['all', 'overview', 'add', 'update', 'delete'])
                    .optional()
                    .describe('Which guide to show. Defaults to all of them.')
            })
        },
        async ({ topic }) => {
            const selected = topic ?? 'all';
            const files = selected === 'all' ? Object.values(DOC_FILES) : [DOC_FILES[selected]];

            try {
                const text = files.map(file => readFileSync(join(DOCS_DIR, file), 'utf8').trim()).join('\n\n---\n\n');
                return { content: [{ type: 'text', text }] };
            } catch (error) {
                const reason = error instanceof Error ? error.message : String(error);
                return { content: [{ type: 'text', text: `Could not read the places docs: ${reason}` }], isError: true };
            }
        }
    );
}
