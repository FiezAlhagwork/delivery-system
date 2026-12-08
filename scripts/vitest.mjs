// Launches Vitest from the project root spelled with an uppercase drive letter.
// On Windows a lowercase one ("c:\", as some terminals and VS Code give it) makes Vitest load
// itself twice, and every test file fails with "failed to find the current suite".
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url)).replace(/^[a-z]:/, (d) => d.toUpperCase());
process.chdir(root);
await import(pathToFileURL(`${root}node_modules/vitest/vitest.mjs`).href);
