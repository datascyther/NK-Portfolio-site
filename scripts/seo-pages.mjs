import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

// Firebase serves these HTML files before falling back to the SPA rewrite.
// Keep the metadata in sync with pageDetails in src/sahor/SahorApp.tsx.
const pages = [
  { path: 'about', title: 'About Nishant K. (Nishant Kumar) | madewithnk', description: 'Meet Nishant K. (Nishant Kumar), an AI creator and product builder known as madewithnk.' },
  { path: 'work', title: 'Work by Nishant K. | madewithnk', description: 'Selected AI products (Jouspace), YouTube essays (171K+ subscribers), and writing on Substack by NK.' },
  { path: 'work/jouspace', title: 'Jouspace Case Study | Nishant K. (madewithnk)', description: 'Explore how Nishant K. built Jouspace, an open-source AI journal for reflection on the web and Android.' },
];
const escapeHtml = value => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const html = await readFile('dist/index.html', 'utf8');
for (const page of pages) {
  const dir = join('dist', page.path);
  await mkdir(dir, { recursive: true });
  const output = html
    .replace(/<title>[^<]*<\/title>/, `<title>${escapeHtml(page.title)}</title>`)
    .replace(/(<meta\s+name="description"\s+content=")[^"]*("\s*\/?>)/, `$1${escapeHtml(page.description)}$2`)
    .replace('href="https://madewithnk.web.app/"', `href="https://madewithnk.web.app/${page.path}"`);
  if (output === html || !output.includes(`https://madewithnk.web.app/${page.path}`) || !output.includes(escapeHtml(page.description))) throw new Error(`Could not set metadata for ${page.path}`);
  await writeFile(join(dir, 'index.html'), output);
}
