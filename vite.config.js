import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// In dev, mount the same /api handlers that Vercel runs in production (memory store).
function apiDev() {
  return {
    name: 'api-dev',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const path = (req.url || '').split('?')[0];
        if (!path.startsWith('/api/')) return next();
        try {
          const mod = await server.ssrLoadModule(`${path}.js`);
          if (req.method === 'POST') {
            const chunks = [];
            for await (const c of req) chunks.push(c);
            try { req.body = JSON.parse(Buffer.concat(chunks).toString() || '{}'); } catch { req.body = undefined; }
          }
          res.status = (c) => { res.statusCode = c; return res; };
          res.json = (o) => { res.setHeader('content-type', 'application/json'); res.end(JSON.stringify(o)); };
          await mod.default(req, res);
        } catch (e) {
          res.statusCode = 500;
          res.end(JSON.stringify({ error: String(e) }));
        }
      });
    },
  };
}

export default defineConfig({ plugins: [react(), tailwindcss(), apiDev()] });
