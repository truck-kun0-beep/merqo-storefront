/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_STORE_API_BASE?: string;
  readonly VITE_STORE_SLUG?: string;
  readonly VITE_STORE_MOCKS?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
