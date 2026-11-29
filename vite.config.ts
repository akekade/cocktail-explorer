import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { handleDraftDrink } from './server/scanDrink';

/** Serves POST /api/draft-drink from the dev and preview servers so the API key never reaches the browser. */
function draftDrinkApi(): Plugin {
  const mount = (middlewares: { use: (path: string, fn: (req: any, res: any) => void) => unknown }) => {
    middlewares.use('/api/draft-drink', (req, res) => void handleDraftDrink(req, res));
  };
  // Note: these hooks must return nothing. Vite treats a returned function as a post-middleware hook.
  return {
    name: 'draft-drink-api',
    configureServer(server) {
      mount(server.middlewares);
    },
    configurePreviewServer(server) {
      mount(server.middlewares);
    },
  };
}

export default defineConfig({
  plugins: [react(), draftDrinkApi()],
});
