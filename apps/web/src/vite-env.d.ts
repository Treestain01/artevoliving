/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Origin of the deployed API, e.g. "https://artevo-api.vercel.app". Empty in dev. */
  readonly VITE_API_BASE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
