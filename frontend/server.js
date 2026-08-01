import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import { createProxyMiddleware } from 'http-proxy-middleware';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function createServer() {
  const app = express();

  // Global request logger
  app.use((req, res, next) => {
    console.log(`[REQUEST] ${req.method} ${req.url}`);
    next();
  });

  // IMPORTANT FIX: Use 'filter' instead of mounting at '/api' to prevent path stripping
  app.use('/api', createProxyMiddleware({
    target: 'https://khalidelectronics.co.ke',
    changeOrigin: true,
    secure: false,
    logLevel: 'debug',
    pathRewrite: (path, req) => {
      // Express strips the '/api' prefix, meaning 'path' arrives as '/categories'
      // We manually attach '/api' back onto the front before sending it to the live server
      return '/api' + path;
    },
    onProxyReq: (proxyReq, req) => {
      console.log('[PROXY] Proxying:', req.method, req.originalUrl, '→', proxyReq.path);
    },
  }));

  // Create Vite server in middleware mode
  const vite = await createViteServer({
    server: { 
      middlewareMode: true,
    },
    appType: 'custom',
  });

  // Let Vite handle its own assets BEFORE the SSR handler intercepts them
  app.use(vite.middlewares);

  // Catch-all route handler for SSR
  app.use(/.*/, async (req, res, next) => {
    const url = req.originalUrl;
    
    // 1. Skip API requests (though the proxy should have caught them first)
    if (url.startsWith('/api')) return next();
    
    // 2. Strip query parameters (e.g., ?v=adaafdd3) before checking the file extension
    const urlWithoutQuery = url.split('?')[0];
    
    // 3. Skip requests for static files (anything with a file extension)
    // Let Vite middleware handle these
    if (
      urlWithoutQuery.match(/\.[a-zA-Z0-9]+$/) || 
      urlWithoutQuery.startsWith('/@') || 
      urlWithoutQuery.startsWith('/__vite')
    ) {
      return next();
    }

    console.log('[SSR] Handling request:', url);

    try {
      // 1. Read index.html
      let template = fs.readFileSync(
        path.resolve(__dirname, 'index.html'),
        'utf-8'
      );

      // 2. Apply Vite HTML transforms (injects HMR client, etc.)
      template = await vite.transformIndexHtml(url, template);

      // 3. Load the server entry (SSR module)
      const { render } = await vite.ssrLoadModule('/src/entry-server.jsx');

      // 4. Render the app HTML
      const { html: appHtml, helmet } = render(url);

      // 5. Inject the app-rendered HTML into the template
      let html = template.replace(`<!--app-html-->`, appHtml);

      // 6. Inject helmet meta tags if available
      if (helmet) {
        if (helmet.title) {
          html = html.replace(
            /<title>.*?<\/title>/,
            helmet.title.toString()
          );
        }
        if (helmet.meta) {
          html = html.replace(
            '</head>',
            `${helmet.meta.toString()}\n</head>`
          );
        }
        if (helmet.link) {
          html = html.replace(
            '</head>',
            `${helmet.link.toString()}\n</head>`
          );
        }
        if (helmet.script) {
          html = html.replace(
            '</head>',
            `${helmet.script.toString()}\n</head>`
          );
        }
      }

      // 7. Remove problematic preload links with production URLs
      const lines = html.split('\n');
      const filteredLines = [];
      let skipUntilClosing = false;
      
      for (const line of lines) {
        if (line.includes('khalidelectronics.co.ke/api/')) {
          skipUntilClosing = true;
          continue;
        }
        if (skipUntilClosing) {
          if (line.includes('/>') || line.includes('</link>')) {
            skipUntilClosing = false;
          }
          continue;
        }
        filteredLines.push(line);
      }
      
      html = filteredLines.join('\n');
      
      // 8. Send the rendered HTML back
      res.status(200).set({ 'Content-Type': 'text/html' }).end(html);
    } catch (e) {
      vite.ssrFixStacktrace(e);
      next(e);
    }
  });

  const port = process.env.PORT || 3000;
  app.listen(port, () => {
    console.log(`\n🚀 Server running at http://localhost:${port}`);
    console.log(`📦 SSR Mode: Development`);
    console.log(`⚡ Vite HMR enabled\n`);
  });
}

createServer();