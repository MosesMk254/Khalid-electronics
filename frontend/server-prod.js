import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import compression from 'compression';
import serveStatic from 'serve-static';
import { createProxyMiddleware } from 'http-proxy-middleware';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const isProduction = process.env.NODE_ENV === 'production';
const port = process.env.PORT || 3000;

async function createServer() {
  const app = express();

  // Add API proxy to avoid CORS issues
  app.use('/api', createProxyMiddleware({
    target: 'https://khalidelectronics.co.ke',
    changeOrigin: true,
    secure: false,
  }));

  // Enable gzip compression
  app.use(compression());

  let vite;
  if (!isProduction) {
    // Development mode - use Vite dev server
    const { createServer: createViteServer } = await import('vite');
    vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });
    app.use(vite.middlewares);
  } else {
    // Production mode - serve static files
    app.use(
      serveStatic(path.resolve(__dirname, 'dist/client'), {
        index: false,
        maxAge: '1y',
        immutable: true,
      })
    );
  }

  // Use catch-all routing
  app.use(/.*/, async (req, res, next) => {
    const url = req.originalUrl;
    
    // 1. Skip API requests
    if (url.startsWith('/api')) return next();
    
    // 2. Skip requests for static files (anything with a file extension)
    // This prevents the server from trying to SSR .json, .css, .js, or image files
    if (url.match(/\.[a-zA-Z0-9]+$/)) {
      return next();
    }


    try {
      let template;
      let render;

      if (!isProduction) {
        template = fs.readFileSync(
          path.resolve(__dirname, 'index.html'),
          'utf-8'
        );
        template = await vite.transformIndexHtml(url, template);
        render = (await vite.ssrLoadModule('/src/entry-server.jsx')).render;
      } else {
        template = fs.readFileSync(
          path.resolve(__dirname, 'dist/client/index.html'),
          'utf-8'
        );
        // Correct extension for production import depending on your build config
        render = (await import('./dist/server/entry-server.js')).render; 
      }

      const { html: appHtml, helmet } = render(url);
      let html = template.replace(`<!--app-html-->`, appHtml);

      if (helmet) {
        if (helmet.title) {
          html = html.replace(/<title>.*?<\/title>/, helmet.title.toString());
        }
        if (helmet.meta) {
          html = html.replace('</head>', `${helmet.meta.toString()}\n</head>`);
        }
        if (helmet.link) {
          html = html.replace('</head>', `${helmet.link.toString()}\n</head>`);
        }
        if (helmet.script) {
          html = html.replace('</head>', `${helmet.script.toString()}\n</head>`);
        }
      }

      res.status(200).set({ 'Content-Type': 'text/html' }).end(html);
    } catch (e) {
      if (!isProduction && vite) {
        vite.ssrFixStacktrace(e);
      }
      console.error(e.stack);
      res.status(500).end(e.stack);
    }
  });

  app.listen(port, () => {
    console.log(`\n🚀 Server running at http://localhost:${port}`);
    console.log(`📦 SSR Mode: ${isProduction ? 'Production' : 'Development'}`);
    if (!isProduction) {
      console.log(`⚡ Vite HMR enabled`);
    }
    console.log();
  });
}

createServer();