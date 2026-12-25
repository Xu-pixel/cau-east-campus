import { preview } from 'vite';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

// Test the production build. Fail on external requests, including accidental CDN dependencies.
export async function previewSite(page, errors) {
  const server = await preview({preview:{host:'127.0.0.1',port:0,open:false}});
  const base = server.resolvedUrls.local[0];
  const {origin} = new URL(base);
  await page.route(/^https?:/, route => {
    const url = route.request().url();
    if (new URL(url).origin === origin) return route.continue();
    errors.push(url);
    return route.abort();
  });
  return {
    base,
    // Explicit HTML paths are still useful for comparisons against archived baselines.
    goto(view) {
      const url = view.endsWith('.html') ? pathToFileURL(resolve(view)) : new URL(base);
      if (view && url.protocol !== 'file:') url.searchParams.set('start',view);
      return page.goto(url.href,{timeout:120000});
    },
    close: async () => {
      server.httpServer.closeAllConnections?.();
      await server.close()
    }
  };
}
