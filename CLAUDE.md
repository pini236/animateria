# Animateria

Animation and component gallery. AI agents use this file to add or consume components.

## Adding a component

1. Create `components/[slug]/index.tsx` — self-contained React component
2. Create `components/[slug]/style.css` — component styles (may be empty if using inline styles)
3. Create `components/[slug]/meta.ts` — metadata
4. Run `npm run generate` to rebuild registry.json and components/map.tsx
5. Run `npm run dev` and verify the component appears and renders correctly

### meta.ts format

No type imports needed — keep meta.ts free of type annotations so the generate script can parse it with eval().

export const meta = {
  slug: 'my-component',           // kebab-case, matches folder name
  name: 'My Component',           // human-readable
  category: 'animation',          // 'animation' | 'effect' | 'ui'
  tags: ['css', 'loop'],          // searchable tags
  description: 'One sentence.',   // shown in the gallery header
  // deps: ['framer-motion'],      // optional: external packages needed
}

## Using a component in another project

1. Read `registry.json` to browse components by category/tag/description
2. Read `components/[slug]/index.tsx` for the full source
3. Read `components/[slug]/style.css` for the styles
4. Copy both files into the target project — adjust props as needed
5. If `meta.deps` lists packages, install them: `npm install [packages]`

## Conventions

- Each component is self-contained — no imports from other gallery components
- All props must have sensible defaults so <MyComponent /> renders with zero config
- TypeScript interface required at the top of `index.tsx`
- CSS lives in `style.css` in the same folder, imported in `index.tsx`
- Add 'use client' to any component using hooks or browser APIs
- Libraries (GSAP, Framer Motion, Three.js) are allowed — declare them in `deps` in meta.ts
- Categories: `animation` | `effect` | `ui`
