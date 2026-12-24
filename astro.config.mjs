import { defineConfig } from 'astro/config';

// Cloud AI tools run this site on Linux and show it under their own address, so the preview is open there.
// On a Mac or Windows computer it stays private to that computer.
const cloud = process.platform === 'linux';

export default defineConfig({ server: { host: cloud, allowedHosts: cloud || ['.vercel.run'] }, build: { format: 'directory' }, compressHTML: false });
