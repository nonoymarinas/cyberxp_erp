import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('../', import.meta.url);
const config = 'projects/cyberxp-iam/src/lib/configuration/platform-api-origin.ts';
const gateway = 'gateway-staging.cyberxp.ai';
const directHost = /\b(?:api-staging\.cyberxp\.ai|api-cyberxp-platform-[\w-]+(?:\.[\w-]+)*\.azurewebsites\.net)\b/i;
const localApi = /https?:\/\/(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?\/api\b/i;
const failures = [];

function inspect(path) {
  for (const entry of readdirSync(new URL(path + '/', root), { withFileTypes: true })) {
    const file = join(path, entry.name).replaceAll('\\', '/');
    if (entry.isDirectory()) {
      if (!['node_modules', 'dist', '.angular'].includes(entry.name)) inspect(file);
      continue;
    }
    if (!/\.(?:ts|js|mjs|json|html)$/.test(file) || /\.(?:spec|test)\.[^.]+$/.test(file)) continue;
    const source = readFileSync(new URL(file, root), 'utf8');
    if (directHost.test(source) || localApi.test(source)) failures.push(file + ': direct Platform API reference');
    if (file !== config && source.toLowerCase().includes(gateway)) failures.push(file + ': duplicated Gateway origin');
  }
}

const source = readFileSync(new URL(config, root), 'utf8').trim();
if (source !== "export const platformApiOrigin = 'https://" + gateway + "';") {
  failures.push(config + ': expected a single Gateway origin without fallback');
}
inspect('src');
inspect('projects');
if (failures.length) {
  console.error(failures.join('\n'));
  process.exitCode = 1;
} else {
  console.log('Angular Platform API origin check passed.');
}
