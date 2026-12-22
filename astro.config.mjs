// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

// https://astro.build/config
const SITE = 'https://rattle.page';

/**
 * Writes dist/sitemap.xml with every built page. Starlight already emits
 * sitemap-index.xml + sitemap-0.xml; this is a single-file sitemap that can be
 * pasted straight into Google Search Console.
 */
function singleSitemap() {
	return {
		name: 'single-sitemap',
		hooks: {
			'astro:build:done': async ({ dir, pages }) => {
				const { writeFile } = await import('node:fs/promises');
				const lastmod = new Date().toISOString().slice(0, 10);
				const locs = [...new Set(
					pages
						.map(({ pathname }) => pathname)
						.filter((pathname) => !pathname.startsWith('404'))
						.map((pathname) => new URL(pathname, SITE).href),
				)].sort();
				const body = [
					'<?xml version="1.0" encoding="UTF-8"?>',
					'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
					...locs.map((loc) => `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${lastmod}</lastmod>\n  </url>`),
					'</urlset>',
					'',
				].join('\n');
				await writeFile(new URL('sitemap.xml', dir), body, 'utf8');
			},
		},
	};
}

export default defineConfig({
	site: SITE,
	markdown: {
		shikiConfig: {
			// Rattle (both the plain .rt syntax and the #![dialect(Rust)] dialect) is
			// Rust-like enough that the Rust grammar highlights it well.
			langAlias: { rattle: 'rust', antt: 'txt' },
		},
	},
	integrations: [
		singleSitemap(),
		starlight({
			title: 'Rattle Docs',
			description: 'Community documentation for the Rattle language: syntax, contracts and proofs, and standard library API reference.',
			social: [
				{ icon: 'github', label: 'GitHub', href: 'https://github.com/rattle-language/docs' },
			],
			editLink: {
				baseUrl: 'https://github.com/rattle-language/docs/edit/main/',
			},
			customCss: ['./src/styles/custom.css'],
			sidebar: [
				{
					label: 'Getting Started',
					items: [
						{ label: 'Overview & Syntax Philosophy', slug: 'index' },
						{ label: 'Quickstart & Building from Source', slug: 'guides/quickstart' },
						{ label: 'Rattle FAQ', slug: 'guides/faq' },
					],
				},
				{
					label: 'Language Syntax',
					items: [
						{ label: 'Core Syntax & Types', slug: 'syntax/core' },
						{ label: 'Control Flow & Pattern Matching', slug: 'syntax/control-flow' },
						{ label: 'Functions, Contracts & Closures', slug: 'syntax/functions' },
						{ label: 'Threads, Locks & Async', slug: 'syntax/concurrency' },
					],
				},
				{
					label: 'Proofs & Dialects',
					items: [
						{ label: 'Proofs, AnTT & Ghost Code', slug: 'guides/proofs' },
						{ label: 'Attributes & Totality Marks', slug: 'guides/attributes' },
						{ label: 'Plain Rattle vs the Rust Dialect', slug: 'guides/dialects' },
					],
				},
				{
					label: 'Standard Library API',
					items: [
						{ label: 'core: Option & Result', slug: 'reference/std-core' },
						{ label: 'std::io (Streams & Traits)', slug: 'reference/std-io' },
						{ label: 'std::net (TCP & UDP)', slug: 'reference/std-net' },
						{ label: 'std::fs (File System)', slug: 'reference/std-fs' },
						{ label: 'async, Futures & Tasks', slug: 'reference/std-async' },
					],
				},
				{
					label: 'Examples',
					items: [
						{ label: 'Tour of the Official Examples', slug: 'guides/examples-tour' },
					],
				},
			],
		}),
	],
});
