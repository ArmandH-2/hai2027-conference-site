import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { load } from 'cheerio';
import { describe, expect, it } from 'vitest';
import Icon from '../../src/components/Icon.astro';

const NAMES = ['menu-2', 'chevron-down', 'x', 'printer', 'file-download'] as const;

async function render(props: { name: (typeof NAMES)[number]; class?: string }) {
  const container = await AstroContainer.create();
  return load(await container.renderToString(Icon, { props }), null, false);
}

describe('Icon', () => {
  for (const name of NAMES) {
    it(`${name}: decorative, 1.25em, stroke 1.75 in currentColor, no inline style`, async () => {
      const $ = await render({ name });
      const svg = $('svg');
      expect(svg).toHaveLength(1);
      expect(svg.attr()).toMatchObject({
        'aria-hidden': 'true',
        focusable: 'false',
        width: '1.25em',
        height: '1.25em',
        stroke: 'currentColor',
        'stroke-width': '1.75',
        fill: 'none',
      });
      expect(svg.find('path').length).toBeGreaterThan(0);
      expect($('[style]')).toHaveLength(0);
    });
  }

  it('passes the class through', async () => {
    const $ = await render({ name: 'x', class: 'shrink-0' });
    expect($('svg').attr('class')).toBe('shrink-0');
  });
});
