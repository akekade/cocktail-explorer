/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Origin of the hosted recipe API (the Cloudflare Worker). Unset means same origin, i.e. the Vite dev server. */
  readonly VITE_API_URL?: string;
}
