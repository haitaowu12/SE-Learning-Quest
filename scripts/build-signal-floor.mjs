import { cp, readFile, writeFile } from 'node:fs/promises';

const output = new URL('../dist/signal-floor/', import.meta.url);
await cp(new URL('../leadership/public/', import.meta.url), output, { recursive: true });
const entry = new URL('index.html', output);
const html = await readFile(entry, 'utf8');
const endpoint = 'https://puwdndubemuphwlikfsk.supabase.co/functions/v1/signal-floor';
await writeFile(entry, html.replace('<head>', '<head>\n    <meta name="room-service" content="' + endpoint + '" />'));
