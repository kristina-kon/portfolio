import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { HtmlBasePlugin } from '@11ty/eleventy';
import { build } from 'esbuild';

export default function (config) {
  // Puts pathPrefix in front of every link and picture in the pages.
  config.addPlugin(HtmlBasePlugin);
  config.addPassthroughCopy('src/assets');
  // Goes behind the address of styles and scripts. It changes when they do, so
  // that a browser never runs an old script on a new page.
  config.addGlobalData('version', () => {
    const hash = createHash('sha256');
    for (const file of ['src/assets/site.css', 'src/assets/site.js', 'scripts/keys3d.js', 'package-lock.json']) hash.update(readFileSync(file));
    return hash.digest('hex').slice(0, 10);
  });
  config.addWatchTarget('src/assets');
  // The solid keys, with three.js, in a file of their own.
  config.addWatchTarget('scripts/keys3d.js');
  config.on('eleventy.after', ({ directories }) => build({ entryPoints: ['scripts/keys3d.js'], outfile: `${directories.output}js/keys3d.js`, bundle: true, minify: true, format: 'esm', target: 'es2022', logLevel: 'error' }));

  // Case study building blocks, used inside the markdown files.
  config.addShortcode('tags', (...items) => `<ul class="traits">${items.map((t) => `<li>${t}</li>`).join('')}</ul>`);
  config.addShortcode('wide', (src, alt) => `<figure class="wide"><img src="/assets/photos/${src}" alt="${alt}" loading="lazy"></figure>`);
  config.addShortcode('trio', (images, caption = '') =>
    `<figure class="wide trio"><div>${images.map(([src, alt]) => `<img src="/assets/photos/${src}" alt="${alt}" loading="lazy">`).join('')}</div>${caption ? `<figcaption>${caption}</figcaption>` : ''}</figure>`);
  // Text still to be written. Shows on the page so nothing slips through.
  config.addShortcode('todo', (text) => `<p class="todo"><b>To write</b> ${text}</p>`);

  config.addCollection('cases', (api) => api.getFilteredByTag('case').sort((a, b) => a.data.order - b.data.order));
  config.addFilter('nextCase', (cases, url) => cases[(cases.findIndex((c) => c.url === url) + 1) % cases.length]);

  config.on('eleventy.after', ({ results }) => {
    const open = results.filter((r) => r.content?.includes('class="todo"')).map((r) => r.url);
    if (open.length) console.log(`[todo] Text still to write on: ${open.join(', ')}`);
  });

  // Where the site lives: / on its own domain, /portfolio/ on GitHub Pages.
  return { pathPrefix: process.env.PATH_PREFIX || '/', dir: { input: 'src' }, markdownTemplateEngine: 'njk', htmlTemplateEngine: 'njk' };
}
