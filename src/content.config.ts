import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { pageSchema } from './lib/content-schema';

// One YAML file per page and language; entry ids are "ar/home", "en/call-for-papers", and so on.
const pages = defineCollection({
  loader: glob({ pattern: '*/*.yaml', base: './src/content/pages' }),
  schema: pageSchema,
});

export const collections = { pages };
