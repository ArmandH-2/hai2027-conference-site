/// <reference types="astro/client" />

interface ImportMetaEnv {
  /** "1" on preview and temporary hosts: pages are marked noindex (threat model T12). */
  readonly PUBLIC_PREVIEW?: string;
}
