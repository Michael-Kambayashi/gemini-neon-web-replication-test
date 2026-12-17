export type EditionKey = 'nextjs' | 'astro';

export interface NavItem {
  id: string;
  label: string;
  href: string;
  hasPing?: boolean;
  action?: 'scroll' | 'readme';
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'features', label: 'FEATURES', href: '#features', action: 'scroll' },
  { id: 'the-repo', label: 'THE REPO', href: '#the-repo', action: 'scroll' },
  { id: 'showcase', label: 'SHOWCASE', href: '#showcase', action: 'scroll' },
  { id: 'pricing', label: 'PRICING', href: '#pricing', hasPing: true, action: 'scroll' },
  { id: 'faq', label: 'FAQ', href: '#faq', action: 'scroll' },
  { id: 'blog', label: 'BLOG', href: '#readme', action: 'readme' },
];

export const MARQUEE_TEXT =
  'BLACK FRIDAY: €299 INSTEAD OF €549, EITHER EDITION, UNTIL 26 DECEMBER';

export interface MinimapStripe {
  id: string;
  theme: 'light' | 'dark';
  weight: number;
}

export const MINIMAP_STRIPES: MinimapStripe[] = [
  { id: 'hero', theme: 'light', weight: 10 },
  { id: 'hours', theme: 'light', weight: 9 },
  { id: 'features', theme: 'dark', weight: 22 },
  { id: 'the-repo', theme: 'light', weight: 14 },
  { id: 'showcase', theme: 'dark', weight: 20 },
  { id: 'pricing', theme: 'light', weight: 10 },
  { id: 'faq', theme: 'dark', weight: 11 },
  { id: 'eye', theme: 'dark', weight: 8 },
  { id: 'footer', theme: 'light', weight: 6 },
];

export interface DaySubItem {
  label: string;
  hours: string;
}

export interface DayBreakdownGroup {
  day: string;
  summary: string;
  cumulativeHours: number;
  isInfinite?: boolean;
  items: DaySubItem[];
}

export const HOURS_BREAKDOWN: DayBreakdownGroup[] = [
  {
    day: 'DAY 01',
    summary: '~8 HRS',
    cumulativeHours: 8,
    items: [
      { label: 'PAGE BUILDER SCHEMA + PREVIEW', hours: '~5' },
      { label: 'STALE CONTENT AFTER PUBLISH', hours: '~3' },
    ],
  },
  {
    day: 'DAY 02',
    summary: '~8 HRS',
    cumulativeHours: 16,
    items: [
      { label: 'DRAFT MODE + LIVE PREVIEW', hours: '~4' },
      { label: 'STUDIO EDITORS CAN ACTUALLY USE', hours: '~3' },
      { label: 'CONTACT FORM + SPAM GUARD', hours: '~1' },
    ],
  },
  {
    day: 'DAY 03',
    summary: '~8 HRS',
    cumulativeHours: 24,
    items: [
      { label: 'SEO, OG IMAGES, SITEMAPS', hours: '~2' },
      { label: 'THE SAME 12 COMPONENTS, AGAIN', hours: '~2' },
      { label: 'REDIRECTS, ANALYTICS, MUX', hours: '~2' },
      { label: 'BIOME, PRETTIER, GIT HOOKS', hours: '~1' },
      { label: 'BASIC AUTH FOR STAGING', hours: '~1' },
    ],
  },
  {
    day: 'DAY 04',
    summary: '~8 HRS',
    cumulativeHours: 32,
    items: [
      { label: 'LOCALE ROUTING + HREFLANG', hours: '~4' },
      { label: 'TRANSLATIONS IN THE STUDIO', hours: '~3' },
      { label: 'LANGUAGE SWITCHER', hours: '~1' },
    ],
  },
  {
    day: 'DAY 05',
    summary: '~8 HRS',
    cumulativeHours: 40,
    items: [
      { label: 'TRANSLATING EVERY PAGE BY HAND', hours: '~5' },
      { label: 'PER-LANGUAGE SEO + SITEMAP', hours: '~3' },
    ],
  },
  {
    day: 'EVERY PROMPT',
    summary: '∞',
    cumulativeHours: 40,
    isInfinite: true,
    items: [{ label: 'AGENT REDESIGNS THE ARCHITECTURE', hours: '∞' }],
  },
];

export interface HoursFlatRow {
  rowIndex: number;
  groupIndex: number;
  cumulativeHours: number;
  label: string;
  hours: string;
}

export const HOURS_FLAT_ROWS: HoursFlatRow[] = (() => {
  const rows: HoursFlatRow[] = [];
  let rowIndex = 0;
  HOURS_BREAKDOWN.forEach((group, groupIndex) => {
    group.items.forEach((item) => {
      rows.push({
        rowIndex,
        groupIndex,
        cumulativeHours: group.cumulativeHours,
        label: item.label,
        hours: item.hours,
      });
      rowIndex += 1;
    });
  });
  return rows;
})();

export interface FeatureBlock {
  index: string;
  tag: string;
  title: string;
  description: string;
  offset: 0 | 1 | 2;
}

export const FEATURES_LIST: FeatureBlock[] = [
  {
    index: '001',
    tag: 'AGENT-NATIVE',
    title: 'AGENTS.md + llms.txt Native Contract',
    description:
      'Every folder ships an explicit architectural contract so Cursor, Claude Code, and Codex extend existing patterns instead of inventing new abstractions.',
    offset: 0,
  },
  {
    index: '002',
    tag: 'SCHEMA AS A SYSTEM',
    title: 'End-to-End Sanity TypeGen',
    description:
      'Schema changes compile directly into strict TypeScript definitions and GROQ query result types. Zero manual interfaces, zero schema drift.',
    offset: 1,
  },
  {
    index: '003',
    tag: 'THE HARD FIELDS ALREADY BUILT',
    title: 'Modular Block Page Builder',
    description:
      'Pre-wired section registry connecting Sanity schema objects, GROQ projections, and strongly-typed frontend components through one source of truth.',
    offset: 2,
  },
  {
    index: '004',
    tag: 'PLOP CLI SCAFFOLDING',
    title: 'Plop CLI Block Scaffolding',
    description:
      'Run one generator command to scaffold a new Sanity block, register it in the page builder union, append the GROQ fragment, and wire the component.',
    offset: 1,
  },
  {
    index: '005',
    tag: 'DRAFT MODE WIRED IN',
    title: 'Instant Visual Editing & Draft Mode',
    description:
      'Stega-encoded Sanity Presentation tool configured out of the box with secure preview routes, click-to-edit overlays, and live draft state.',
    offset: 0,
  },
  {
    index: '006',
    tag: 'WEBHOOKS INVALIDATE ON PUBLISH',
    title: 'Fine-Grained Cache Invalidation',
    description:
      'Tag-based revalidation webhook handlers map published Sanity document IDs and slugs directly to edge cache tags without full-site rebuilds.',
    offset: 1,
  },
  {
    index: '007',
    tag: 'A LINK FIELD THAT HANDLES EVERYTHING',
    title: 'Typed Link & Slug Resolver',
    description:
      'Unified internal/external link object supporting page references, anchors, downloads, and automatic canonical URL resolution across locales.',
    offset: 2,
  },
  {
    index: '008',
    tag: 'SEO DONE, NOT DEFERRED',
    title: 'Metadata, Sitemap & OG Image Pipeline',
    description:
      'Fallback-aware SEO fields per document, automated XML sitemap generation, robots directives, and edge-rendered Open Graph templates.',
    offset: 1,
  },
  {
    index: '009',
    tag: 'ONE MEDIA FIELD, ONE SHAPE',
    title: 'Zero-Bloat UI Primitives',
    description:
      'No heavy component library lock-in. Clean, semantic primitives for responsive media, rich Portable Text, and accessible navigation.',
    offset: 0,
  },
  {
    index: '010',
    tag: 'WIRED UP, NOT JUST CLONED',
    title: 'Production-Proven Across Award Sites',
    description:
      'Extracted from real client builds shipped for studios winning Awwwards, FWA, and CSSDA — hardened under real editorial teams.',
    offset: 2,
  },
];

export interface RepoFile {
  path: string;
  name: string;
  folder: string;
  language: string;
  content: string;
}

export const REPO_FILES_BY_EDITION: Record<EditionKey, RepoFile[]> = {
  nextjs: [
    {
      path: 'README.md',
      name: 'README.md',
      folder: '',
      language: 'markdown',
      content: `# THE CONTENT ARCHITECTURE — NEXT.JS EDITION

Agent-ready Sanity 7 + Next.js 16 App Router starter kit with zero architectural drift.

## Quick Start
1. pnpm install
2. cp .env.example .env.local
3. pnpm sanity:init --dataset production
4. pnpm typegen
5. pnpm dev

## Repository Topology
- .agents/          Architectural skills & agent checklists
- app/(web)/        Public App Router routes & metadata endpoints
- app/(studio)/     Embedded Sanity Studio v3/v4 route
- components/       Zero-bloat semantic UI & media primitives
- features/         Domain modules (blocks, fetch, seo, links)
- sanity/           Schemas, GROQ queries, desk structure & TypeGen

## Core Conventions
- Every page builder block owns its schema, GROQ fragment & view
- Never duplicate GROQ projections — compose from \`sanity/queries/fragments.ts\`
- Scaffold new blocks in 2 seconds via \`pnpm plop block\`
- Execute \`pnpm typegen\` after every schema or GROQ modification
- Always use \`sanityFetch({ query, params, tags })\` for cache boundaries
- Read \`AGENTS.md\` before modifying routing, stega, or revalidation.`,
    },
    {
      path: 'AGENTS.md',
      name: 'AGENTS.md',
      folder: '',
      language: 'markdown',
      content: `# AGENTS.md — Architectural Invariants

1. SINGLE SOURCE OF TRUTH
   Every block MUST declare:
   - schema: sanity/schema/blocks/<name>.ts
   - query:  sanity/queries/blocks/<name>.ts
   - view:   features/blocks/<Name>/<Name>.tsx

2. TYPE SAFETY (DRIFT = 0)
   After any schema or query edit, execute \`pnpm typegen\`.
   Never write manual response interfaces for Sanity documents.

3. CACHE BOUNDARIES
   Use \`sanityFetch({ query, params, tags })\` exclusively.
   Tags follow \`doc:<_type>\` or \`slug:<slug>\`.`,
    },
    {
      path: 'plopfile.mjs',
      name: 'plopfile.mjs',
      folder: '',
      language: 'js',
      content: `export default function (plop) {
  plop.setGenerator('block', {
    description: 'Scaffold a Sanity block schema, GROQ fragment, and React view',
    prompts: [{ type: 'input', name: 'name', message: 'Block name (camelCase):' }],
    actions: [
      { type: 'add', path: 'sanity/schema/blocks/{{name}}.ts', templateFile: '.agents/tpl/schema.hbs' },
      { type: 'add', path: 'features/blocks/{{pascalCase name}}/{{pascalCase name}}.tsx', templateFile: '.agents/tpl/view.hbs' },
    ],
  });
}`,
    },
    {
      path: '.agents/skills/blocks.md',
      name: 'blocks.md',
      folder: '.agents/skills',
      language: 'markdown',
      content: `# Skill: Adding a Page Builder Block
Run \`pnpm plop block\` first. Register the generated block in \`sanity/schema/blocks/index.ts\` and \`features/blocks/BlockRenderer.tsx\`.`,
    },
    {
      path: '.agents/skills/typegen.md',
      name: 'typegen.md',
      folder: '.agents/skills',
      language: 'markdown',
      content: `# Skill: Sanity TypeGen Workflow
1. Edit schema or defineQuery()
2. Run \`pnpm typegen\`
3. Import generated types from \`@/sanity/types.generated\`.`,
    },
    {
      path: '.agents/rules/cache.md',
      name: 'cache.md',
      folder: '.agents/rules',
      language: 'markdown',
      content: `# Cache Invalidation Contract
All mutations publish Sanity webhook payloads to \`/api/revalidate\` with signature verification and tag-level invalidation.`,
    },
    {
      path: 'app/(web)/[...slug]/page.tsx',
      name: 'page.tsx',
      folder: 'app/(web)/[...slug]',
      language: 'tsx',
      content: `import { notFound } from 'next/navigation';
import { sanityFetch } from '@/features/fetch/client';
import { PAGE_BY_SLUG_QUERY } from '@/sanity/queries/page';
import { BlockRenderer } from '@/features/blocks/BlockRenderer';
import { buildMetadata } from '@/features/seo/metadata';

interface PageProps {
  params: Promise<{ slug?: string[] }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { slug = ['home'] } = await params;
  const pathname = '/' + slug.join('/');
  const page = await sanityFetch({
    query: PAGE_BY_SLUG_QUERY,
    params: { pathname },
    tags: [\`slug:\${pathname}\`],
  });

  if (!page) return {};
  return buildMetadata(page.seo);
}

export default async function DynamicPage({ params }: PageProps) {
  const { slug = ['home'] } = await params;
  const pathname = '/' + slug.join('/');

  const page = await sanityFetch({
    query: PAGE_BY_SLUG_QUERY,
    params: { pathname },
    tags: [\`slug:\${pathname}\`, 'doc:page'],
  });

  if (!page) notFound();

  return (
    <main data-page-id={page._id}>
      <BlockRenderer blocks={page.blocks ?? []} />
    </main>
  );
}`,
    },
    {
      path: 'app/(web)/layout.tsx',
      name: 'layout.tsx',
      folder: 'app/(web)',
      language: 'tsx',
      content: `import { draftMode } from 'next/headers';
import { VisualEditing } from 'next-sanity';

export default async function WebLayout({ children }: { children: React.ReactNode }) {
  const { isEnabled } = await draftMode();
  return (
    <>
      {children}
      {isEnabled && <VisualEditing />}
    </>
  );
}`,
    },
    {
      path: 'app/llms.txt/route.ts',
      name: 'route.ts',
      folder: 'app/llms.txt',
      language: 'ts',
      content: `import { NextResponse } from 'next/server';
import { sanityFetch } from '@/features/fetch/client';
import { LLMS_INDEX_QUERY } from '@/sanity/queries/llms';

export const revalidate = 3600;

export async function GET() {
  const pages = await sanityFetch({
    query: LLMS_INDEX_QUERY,
    tags: ['doc:page', 'llms'],
  });

  const lines = [
    '# Site Content Index',
    '> Auto-generated from Sanity CMS for LLM consumption.',
    '',
    ...pages.map((p) => \`- [\${p.title}](\${p.url}): \${p.summary ?? ''}\`),
  ];

  return new NextResponse(lines.join('\\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}`,
    },
    {
      path: 'app/api/revalidate/route.ts',
      name: 'route.ts',
      folder: 'app/api/revalidate',
      language: 'ts',
      content: `import { revalidateTag } from 'next/cache';
import { NextResponse, type NextRequest } from 'next/server';

export async function POST(req: NextRequest) {
  const body = await req.json();
  if (body?._type) revalidateTag(\`doc:\${body._type}\`);
  if (body?.slug?.current) revalidateTag(\`slug:/\${body.slug.current}\`);
  return NextResponse.json({ revalidated: true });
}`,
    },
    {
      path: 'app/sitemap.ts',
      name: 'sitemap.ts',
      folder: 'app',
      language: 'ts',
      content: `import type { MetadataRoute } from 'next';
import { sanityFetch } from '@/features/fetch/client';
import { SITEMAP_QUERY } from '@/sanity/queries/seo';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const routes = await sanityFetch({ query: SITEMAP_QUERY, tags: ['doc:page'] });
  return routes.map((r) => ({ url: r.url, lastModified: r._updatedAt }));
}`,
    },
    {
      path: 'components/Media/SanityImage.tsx',
      name: 'SanityImage.tsx',
      folder: 'components/Media',
      language: 'tsx',
      content: `import { urlFor } from '@/sanity/lib/image';

export function SanityImage({ image, alt }: { image: unknown; alt?: string }) {
  if (!image) return null;
  return <img src={urlFor(image).auto('format').url()} alt={alt ?? ''} loading="lazy" />;
}`,
    },
    {
      path: 'components/RichText/PortableText.tsx',
      name: 'PortableText.tsx',
      folder: 'components/RichText',
      language: 'tsx',
      content: `import { PortableText as SanityPortableText } from '@portabletext/react';

export function PortableText({ value }: { value: any[] }) {
  return <SanityPortableText value={value} />;
}`,
    },
    {
      path: 'features/blocks/BlockRenderer.tsx',
      name: 'BlockRenderer.tsx',
      folder: 'features/blocks',
      language: 'tsx',
      content: `const BLOCK_MAP = {
  heroSplit: () => import('./HeroSplit/HeroSplit'),
  editorialGrid: () => import('./EditorialGrid/EditorialGrid'),
};

export function BlockRenderer({ blocks }: { blocks: Array<{ _key: string; _type: string }> }) {
  return blocks.map((block) => <section key={block._key} data-block={block._type} />);
}`,
    },
    {
      path: 'features/fetch/client.ts',
      name: 'client.ts',
      folder: 'features/fetch',
      language: 'ts',
      content: `import { createClient, type QueryParams } from 'next-sanity';
import { draftMode } from 'next/headers';

export const sanityClient = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID!,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET!,
  apiVersion: '2025-02-01',
  useCdn: true,
  stega: { studioUrl: '/studio' },
});

export async function sanityFetch<QueryResponse>({
  query,
  params = {},
  tags = [],
}: {
  query: string;
  params?: QueryParams;
  tags?: string[];
}): Promise<QueryResponse> {
  const { isEnabled } = await draftMode();
  return sanityClient.fetch<QueryResponse>(query, params, {
    perspective: isEnabled ? 'previewDrafts' : 'published',
    useCdn: !isEnabled,
    stega: isEnabled,
    next: { revalidate: isEnabled ? 0 : false, tags },
  });
}`,
    },
    {
      path: 'features/links/resolveLink.ts',
      name: 'resolveLink.ts',
      folder: 'features/links',
      language: 'ts',
      content: `export function resolveLink(link?: { type?: string; internalSlug?: string; externalUrl?: string }) {
  if (!link) return '#';
  return link.type === 'internal' ? \`/\${link.internalSlug ?? ''}\` : link.externalUrl ?? '#';
}`,
    },
    {
      path: 'features/seo/metadata.ts',
      name: 'metadata.ts',
      folder: 'features/seo',
      language: 'ts',
      content: `import type { Metadata } from 'next';

export function buildMetadata(seo?: { title?: string; description?: string }): Metadata {
  return {
    title: seo?.title ?? 'Untitled',
    description: seo?.description ?? '',
  };
}`,
    },
    {
      path: 'sanity/schema/page.ts',
      name: 'page.ts',
      folder: 'sanity/schema',
      language: 'ts',
      content: `import { defineField, defineType } from 'sanity';
import { blockRegistry } from './blocks';

export const pageType = defineType({
  name: 'page',
  title: 'Page',
  type: 'document',
  fields: [
    defineField({ name: 'title', type: 'string', validation: (rule) => rule.required() }),
    defineField({ name: 'slug', type: 'slug', options: { source: 'title', maxLength: 96 } }),
    defineField({
      name: 'blocks',
      title: 'Page Builder',
      type: 'array',
      of: blockRegistry.map((block) => ({ type: block.name })),
    }),
    defineField({ name: 'seo', type: 'seoFields' }),
  ],
});`,
    },
    {
      path: 'sanity/queries/page.ts',
      name: 'page.ts',
      folder: 'sanity/queries',
      language: 'ts',
      content: `import { defineQuery } from 'next-sanity';
import { BLOCKS_FRAGMENT, SEO_FRAGMENT } from './fragments';

export const PAGE_BY_SLUG_QUERY = defineQuery(\`
  *[_type == "page" && slug.current == $pathname][0]{
    _id,
    title,
    \${BLOCKS_FRAGMENT},
    \${SEO_FRAGMENT}
  }
\`);`,
    },
    {
      path: 'sanity/queries/fragments.ts',
      name: 'fragments.ts',
      folder: 'sanity/queries',
      language: 'ts',
      content: `export const SEO_FRAGMENT = \`seo { title, description, noIndex }\`;
export const BLOCKS_FRAGMENT = \`blocks[] { _key, _type }\`;`,
    },
  ],
  astro: [
    {
      path: 'README.md',
      name: 'README.md',
      folder: '',
      language: 'markdown',
      content: `# THE CONTENT ARCHITECTURE — ASTRO EDITION

Agent-ready Sanity 7 + Astro 7 starter kit with zero architectural drift.

## Quick Start
1. pnpm install
2. cp .env.example .env
3. pnpm sanity:init --dataset production
4. pnpm typegen
5. pnpm dev

## Repository Topology
- .agents/          Architectural skills & agent checklists
- src/pages/        Astro routes, SSR preview & llms.txt endpoints
- src/components/   Zero-JS Astro primitives & islands
- src/features/     Domain modules (blocks, fetch, seo, links)
- sanity/           Schemas, GROQ queries, desk structure & TypeGen

## Core Conventions
- All page builder blocks live in \`src/features/blocks/\`
- Shared GROQ fragments stay in \`sanity/queries/fragments.ts\`
- Scaffold new blocks in 2 seconds via \`pnpm plop block\`
- Ship zero client JS by default; hydrate islands explicitly
- Execute \`pnpm typegen\` after every schema or GROQ modification
- Read \`AGENTS.md\` before changing SSR/SSG adapters.`,
    },
    {
      path: 'AGENTS.md',
      name: 'AGENTS.md',
      folder: '',
      language: 'markdown',
      content: `# AGENTS.md — Astro Edition Invariants

1. SINGLE SOURCE OF TRUTH
   Every block MUST declare:
   - schema: sanity/schema/blocks/<name>.ts
   - query:  sanity/queries/blocks/<name>.ts
   - view:   src/features/blocks/<Name>/<Name>.astro

2. ISLAND DISCIPLINE
   Ship zero client JS by default. Only hydrate interactive
   blocks explicitly via \`client:visible\` or \`client:idle\`.

3. TYPEGEN ENFORCEMENT
   Run \`pnpm typegen\` on every schema modification. DRIFT = 0.`,
    },
    {
      path: 'plopfile.mjs',
      name: 'plopfile.mjs',
      folder: '',
      language: 'js',
      content: `export default function (plop) {
  plop.setGenerator('block', {
    description: 'Scaffold a Sanity block schema and Astro view',
    prompts: [{ type: 'input', name: 'name', message: 'Block name:' }],
    actions: [
      { type: 'add', path: 'sanity/schema/blocks/{{name}}.ts', templateFile: '.agents/tpl/schema.hbs' },
      { type: 'add', path: 'src/features/blocks/{{pascalCase name}}/{{pascalCase name}}.astro', templateFile: '.agents/tpl/astro.hbs' },
    ],
  });
}`,
    },
    {
      path: '.agents/skills/blocks.md',
      name: 'blocks.md',
      folder: '.agents/skills',
      language: 'markdown',
      content: `# Skill: Adding an Astro Page Builder Block
Run \`pnpm plop block\`, register the block schema, and map it inside \`BlockRenderer.astro\`.`,
    },
    {
      path: '.agents/skills/islands.md',
      name: 'islands.md',
      folder: '.agents/skills',
      language: 'markdown',
      content: `# Skill: Island Hydration Discipline
Keep 90%+ of blocks pure \`.astro\` templates. Attach \`client:visible\` strictly for interactive islands.`,
    },
    {
      path: 'src/pages/[...slug].astro',
      name: '[...slug].astro',
      folder: 'src/pages',
      language: 'astro',
      content: `---
import Layout from '@/layouts/Layout.astro';
import BlockRenderer from '@/features/blocks/BlockRenderer.astro';
import { sanityFetch } from '@/features/fetch/client';
import { PAGE_BY_SLUG_QUERY } from '@/sanity/queries/page';

const pathname = '/' + (Astro.params.slug ?? 'home');
const isPreview = Astro.cookies.has('__sanity_preview');

const page = await sanityFetch({
  query: PAGE_BY_SLUG_QUERY,
  params: { pathname },
  preview: isPreview,
});

if (!page) {
  return Astro.redirect('/404');
}
---

<Layout seo={page.seo}>
  <main data-page-id={page._id}>
    <BlockRenderer blocks={page.blocks ?? []} />
  </main>
</Layout>`,
    },
    {
      path: 'src/pages/llms.txt.ts',
      name: 'llms.txt.ts',
      folder: 'src/pages',
      language: 'ts',
      content: `import type { APIRoute } from 'astro';
import { sanityFetch } from '@/features/fetch/client';
import { LLMS_INDEX_QUERY } from '@/sanity/queries/llms';

export const GET: APIRoute = async () => {
  const pages = await sanityFetch({ query: LLMS_INDEX_QUERY });

  const body = [
    '# Site Content Index',
    '> Auto-generated from Sanity CMS for LLM consumption.',
    '',
    ...pages.map((p) => \`- [\${p.title}](\${p.url}): \${p.summary ?? ''}\`),
  ].join('\\n');

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};`,
    },
    {
      path: 'src/pages/sitemap.xml.ts',
      name: 'sitemap.xml.ts',
      folder: 'src/pages',
      language: 'ts',
      content: `import type { APIRoute } from 'astro';
import { sanityFetch } from '@/features/fetch/client';
import { SITEMAP_QUERY } from '@/sanity/queries/seo';

export const GET: APIRoute = async () => {
  const routes = await sanityFetch({ query: SITEMAP_QUERY });
  return new Response(JSON.stringify(routes));
};`,
    },
    {
      path: 'src/components/SanityImage.astro',
      name: 'SanityImage.astro',
      folder: 'src/components',
      language: 'astro',
      content: `---
import { urlFor } from '@/sanity/lib/image';
const { image, alt = '' } = Astro.props;
---
{image && <img src={urlFor(image).auto('format').url()} alt={alt} loading="lazy" />}`,
    },
    {
      path: 'src/components/PortableText.astro',
      name: 'PortableText.astro',
      folder: 'src/components',
      language: 'astro',
      content: `---
import { PortableText as AstroPortableText } from 'astro-portabletext';
const { value } = Astro.props;
---
<AstroPortableText value={value} />`,
    },
    {
      path: 'src/features/blocks/BlockRenderer.astro',
      name: 'BlockRenderer.astro',
      folder: 'src/features/blocks',
      language: 'astro',
      content: `---
const { blocks = [] } = Astro.props;
---
{blocks.map((block: { _type: string }) => <section data-block={block._type} />)}`,
    },
    {
      path: 'src/features/fetch/client.ts',
      name: 'client.ts',
      folder: 'src/features/fetch',
      language: 'ts',
      content: `import { createClient, type QueryParams } from '@sanity/client';

export const sanityClient = createClient({
  projectId: import.meta.env.PUBLIC_SANITY_PROJECT_ID,
  dataset: import.meta.env.PUBLIC_SANITY_DATASET,
  apiVersion: '2025-02-01',
  useCdn: true,
});

export async function sanityFetch<T>({
  query,
  params = {},
  preview = false,
}: {
  query: string;
  params?: QueryParams;
  preview?: boolean;
}): Promise<T> {
  return sanityClient.fetch<T>(query, params, {
    perspective: preview ? 'previewDrafts' : 'published',
    useCdn: !preview,
  });
}`,
    },
    {
      path: 'src/features/links/resolveLink.ts',
      name: 'resolveLink.ts',
      folder: 'src/features/links',
      language: 'ts',
      content: `export function resolveLink(link?: { type?: string; internalSlug?: string; externalUrl?: string }) {
  if (!link) return '#';
  return link.type === 'internal' ? \`/\${link.internalSlug ?? ''}\` : link.externalUrl ?? '#';
}`,
    },
    {
      path: 'src/features/seo/metadata.ts',
      name: 'metadata.ts',
      folder: 'src/features/seo',
      language: 'ts',
      content: `export function buildSeoTags(seo?: { title?: string; description?: string }) {
  return { title: seo?.title ?? 'Untitled', description: seo?.description ?? '' };
}`,
    },
    {
      path: 'sanity/schema/page.ts',
      name: 'page.ts',
      folder: 'sanity/schema',
      language: 'ts',
      content: `import { defineField, defineType } from 'sanity';
import { blockRegistry } from './blocks';

export const pageType = defineType({
  name: 'page',
  title: 'Page',
  type: 'document',
  fields: [
    defineField({ name: 'title', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'slug', type: 'slug', options: { source: 'title' } }),
    defineField({
      name: 'blocks',
      type: 'array',
      of: blockRegistry.map((b) => ({ type: b.name })),
    }),
    defineField({ name: 'seo', type: 'seoFields' }),
  ],
});`,
    },
    {
      path: 'sanity/queries/page.ts',
      name: 'page.ts',
      folder: 'sanity/queries',
      language: 'ts',
      content: `export const PAGE_BY_SLUG_QUERY = \`
  *[_type == "page" && slug.current == $pathname][0]{
    _id,
    title,
    blocks[]{ _key, _type },
    seo{ title, description }
  }
\`;`,
    },
    {
      path: 'sanity/queries/fragments.ts',
      name: 'fragments.ts',
      folder: 'sanity/queries',
      language: 'ts',
      content: `export const SEO_FRAGMENT = \`seo { title, description, noIndex }\`;
export const BLOCKS_FRAGMENT = \`blocks[] { _key, _type }\`;`,
    },
    {
      path: 'sanity/sanity.config.ts',
      name: 'sanity.config.ts',
      folder: 'sanity',
      language: 'ts',
      content: `import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { presentationTool } from 'sanity/presentation';

export default defineConfig({
  name: 'default',
  title: 'The Content Architecture',
  plugins: [structureTool(), presentationTool({ previewUrl: '/api/preview' })],
});`,
    },
  ],
};

export const REPO_COMMITS = [
  { hash: 'a91f4c2', date: 'TODAY', message: 'chore(typegen): sync Sanity 7 + Next 16.x query definitions' },
  { hash: '7e21d8b', date: '2D AGO', message: 'feat(agents): tighten AGENTS.md cache tag invariants' },
  { hash: '3c09a14', date: '5D AGO', message: 'feat(plop): auto-register new block schemas & fragments' },
  { hash: '91b0f77', date: '1W AGO', message: 'fix(stega): preserve visual editing overlays inside portals' },
  { hash: '44d8e21', date: '2W AGO', message: 'feat(llms): add structured markdown export to /llms.txt' },
];

export type ShowcasePatternMode =
  | 'monolith'
  | 'arch'
  | 'bracket'
  | 'mountain'
  | 'grid'
  | 'orbit'
  | 'bot'
  | 'prism'
  | 'wave'
  | 'pulse'
  | 'spiral'
  | 'fingerprint';

export interface ShowcaseItem {
  id: string;
  title: string;
  studio: string;
  recognition: string;
  pattern: ShowcasePatternMode;
}

export const SHOWCASE_ITEMS: ShowcaseItem[] = [
  {
    id: 'good-fella',
    title: 'Good Fella',
    studio: 'DESIGN STUDIO',
    recognition: 'AWWWARDS SOTD',
    pattern: 'monolith',
  },
  {
    id: 'house-of-honey',
    title: 'House of Honey',
    studio: 'INTERIOR ARCHITECTURE',
    recognition: 'FEATURED BUILD',
    pattern: 'arch',
  },
  {
    id: 'bracket',
    title: 'Bracket',
    studio: 'FINTECH INFRASTRUCTURE',
    recognition: 'CSSDA WINNER',
    pattern: 'bracket',
  },
  {
    id: 'aspen-search',
    title: 'Aspen Search',
    studio: 'EXECUTIVE ADVISORY',
    recognition: 'AWWWARDS DEV',
    pattern: 'mountain',
  },
  {
    id: 'anuc-home',
    title: 'Anuc Home',
    studio: 'INDUSTRIAL OBJECTS',
    recognition: 'FWA NOMINEE',
    pattern: 'grid',
  },
  {
    id: 'edoardo-lunardi',
    title: 'Edoardo Lunardi',
    studio: 'CREATIVE DIRECTION',
    recognition: 'AWWWARDS SOTD',
    pattern: 'orbit',
  },
  {
    id: 'serve-robotics',
    title: 'Serve Robotics',
    studio: 'AUTONOMOUS DELIVERY',
    recognition: 'ENTERPRISE SCALE',
    pattern: 'bot',
  },
  {
    id: 'prism',
    title: 'Prism',
    studio: 'ANALYTICS PLATFORM',
    recognition: 'CSSDA UI/UX',
    pattern: 'prism',
  },
  {
    id: 'muralia',
    title: 'Muralia',
    studio: 'BESPOKE SURFACES',
    recognition: 'EDITORIAL ARCH',
    pattern: 'wave',
  },
  {
    id: 'blink',
    title: 'blink',
    studio: 'REAL-TIME COMMERCE',
    recognition: 'FWA OF THE DAY',
    pattern: 'pulse',
  },
  {
    id: 'creative-lives',
    title: 'Creative Lives in Progress',
    studio: 'EDITORIAL PUBLICATION',
    recognition: 'HIGH TRAFFIC',
    pattern: 'spiral',
  },
  {
    id: 'content-arch',
    title: 'The Content Architecture',
    studio: 'REFERENCE IMPLEMENTATION',
    recognition: 'OPEN INSPECTION',
    pattern: 'fingerprint',
  },
];

export interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  quote: string;
  patternSeed: number;
}

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'julian',
    name: 'Julian Fella',
    role: 'Founder, Good Fella Studio',
    quote:
      'Every project used to start with three days of Sanity plumbing before we could touch typography or motion. Now our agents scaffold blocks directly inside a structure that never fights us.',
    patternSeed: 1,
  },
  {
    id: 'elliott',
    name: 'Elliott Mangham',
    role: 'Technical Director',
    quote:
      'The TypeGen + AGENTS.md pairing is the real unlock. Junior devs and AI coding tools both stay completely aligned with the GROQ fragments and cache tags from commit one.',
    patternSeed: 2,
  },
  {
    id: 'malik',
    name: 'Malik Kotb',
    role: 'Staff Creative Engineer',
    quote:
      'Zero bloat, zero opinionated CSS frameworks to rip out, and Visual Editing actually works in production. Paid for itself on the first client kickoff.',
    patternSeed: 3,
  },
];

export interface PricingEditionData {
  key: EditionKey;
  label: string;
  firstFeature: string;
  footnote: string;
}

export const PRICING_EDITIONS: Record<EditionKey, PricingEditionData> = {
  nextjs: {
    key: 'nextjs',
    label: 'NEXT.JS',
    firstFeature:
      'Full Next.js 16 App Router + Sanity 7 starter repository with TypeGen, Visual Editing & tag revalidation',
    footnote: 'Includes private GitHub repo invite for Next.js Edition + lifetime updates.',
  },
  astro: {
    key: 'astro',
    label: 'ASTRO',
    firstFeature:
      'Full Astro 5/7 + Sanity 7 starter repository with zero-JS islands, Visual Editing & hybrid SSR',
    footnote: 'Includes private GitHub repo invite for Astro Edition + lifetime updates.',
  },
};

export const PRICING_SHARED_ITEMS = [
  'AGENTS.md, llms.txt & Plop CLI block generators pre-configured',
  'Modular page builder registry with typed link, media & SEO pipelines',
  'Production-hardened draft mode, stega overlays & webhook cache handlers',
  'Commercial license for unlimited client and personal projects',
];

export interface FaqItem {
  id: string;
  code: string;
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'q1',
    code: 'Q.001',
    question: 'What exactly do I receive after purchasing?',
    answer:
      'Immediate access to the private GitHub repository for your chosen edition (Next.js or Astro), complete with full git history, Plop generators, Sanity studio config, AGENTS.md, and lifetime updates.',
  },
  {
    id: 'q2',
    code: 'Q.002',
    question: 'Why are Next.js and Astro offered as separate editions?',
    answer:
      'Each edition is idiomatic to its runtime — App Router cache tags and React Server Components for Next.js, or island hydration and Astro endpoints for Astro — rather than a compromised wrapper.',
  },
  {
    id: 'q3',
    code: 'Q.003',
    question: 'How does AGENTS.md actually stop AI tools from drifting?',
    answer:
      'AI coding agents read AGENTS.md and llms.txt first. By documenting exact file placement, TypeGen rules, and Plop CLI commands right at the repo root, agents extend your kit cleanly.',
  },
  {
    id: 'q4',
    code: 'Q.004',
    question: 'Does it include an opinionated CSS or UI library?',
    answer:
      'No. You get clean semantic primitives and layout wrappers so design engineers can bring Tailwind, vanilla CSS, GSAP, or custom WebGL without ripping out pre-styled cards.',
  },
  {
    id: 'q5',
    code: 'Q.005',
    question: 'Can I use this on unlimited client projects?',
    answer:
      'Yes. A single license covers unlimited personal and client commercial builds for you or your studio.',
  },
  {
    id: 'q6',
    code: 'Q.006',
    question: 'Which Sanity version and features are supported?',
    answer:
      'Built for Sanity Studio v3/v4+ and Sanity 7 APIs, including Presentation Tool (Visual Editing), stega encoding, Sanity TypeGen, and structured Portable Text.',
  },
  {
    id: 'q7',
    code: 'Q.007',
    question: 'How is caching and revalidation handled?',
    answer:
      'Next.js ships tag-based revalidateTag webhooks mapped to Sanity document types and slugs. Astro supports static builds with webhook triggers as well as on-demand SSR preview.',
  },
  {
    id: 'q8',
    code: 'Q.008',
    question: 'What happens when Sanity or Next.js releases a major update?',
    answer:
      'Every license includes lifetime repository updates. Breaking framework changes are tested and merged upstream so you can pull clean diffs.',
  },
  {
    id: 'q9',
    code: 'Q.009',
    question: 'Is TypeScript strict mode enabled?',
    answer:
      'Yes. Strict TypeScript is enforced end-to-end, powered by Sanity TypeGen so GROQ queries return verified types without manual annotations.',
  },
  {
    id: 'q10',
    code: 'Q.010',
    question: 'Can I inspect the codebase before buying?',
    answer:
      'Yes — the interactive IDE section above lets you browse the real folder structure, inspect key files, and run commands inside the simulated terminal.',
  },
  {
    id: 'q11',
    code: 'Q.011',
    question: 'Do I need a paid Sanity plan to use this kit?',
    answer:
      'No. Everything runs smoothly on Sanity’s generous free tier and scales seamlessly to Growth or Enterprise plans when client traffic grows.',
  },
  {
    id: 'q12',
    code: 'Q.012',
    question: 'How do team licenses or agency seats work?',
    answer:
      'If your studio has multiple engineers collaborating inside the repo, reach out via the contact links for multi-seat GitHub organization invites.',
  },
];

export interface ReadmeSection {
  id: string;
  code: string;
  title: string;
  paragraphs: string[];
}

export const README_SECTIONS: ReadmeSection[] = [
  {
    id: 'why-this-exists',
    code: '001 / WHY THIS EXISTS',
    title: 'Stop rebuilding the same CMS foundation.',
    paragraphs: [
      'Every studio website starts the same way: half a week spent wiring Sanity schemas, GROQ fragments, preview cookies, SEO fallbacks, and slug routing before a single bespoke interaction gets built.',
      'When AI coding assistants entered the workflow, they multiplied the problem. Without a strict architectural contract, every prompt invented a slightly different pattern for fetching data or registering blocks.',
      'The Content Architecture captures the exact baseline extracted across dozens of award-winning client launches so both humans and agents start at day five.',
    ],
  },
  {
    id: 'why-i-keep-shipping',
    code: '002 / WHY I KEEP SHIPPING IT',
    title: 'Maintained in production, not in theory.',
    paragraphs: [
      'Boilerplates rot the moment their author stops using them. This repository is the living starting point we clone for real client commissions every month.',
      'Whenever Sanity TypeGen improves, Next.js ships a cleaner cache primitive, or Astro refines island hydration, those upgrades land here first — battle-tested against live editorial workflows.',
    ],
  },
  {
    id: 'who-am-i',
    code: '003 / WHO AM I',
    title: 'Built by design engineers who ship.',
    paragraphs: [
      'Crafted for independent studios, creative developers, and technical directors who care deeply about typography, motion craft, and clean data models.',
      'Zero agency bloat, zero subscription lock-in — just a crisp repository you can read in ten minutes and trust for years.',
    ],
  },
];
