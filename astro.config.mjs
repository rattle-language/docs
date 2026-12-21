// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

// https://astro.build/config
export default defineConfig({
	site: 'https://rattle.page',
	integrations: [
		starlight({
			title: 'Rattle Docs',
			description: 'Official API reference, syntax specification, and language documentation for Rattle.',
			social: [
				{ icon: 'github', label: 'GitHub', href: 'https://github.com/rattledev/rattle-docs' },
			],
			editLink: {
				baseUrl: 'https://github.com/rattledev/rattle-docs/edit/main/',
			},
			customCss: ['./src/styles/custom.css'],
			sidebar: [
				{
					label: 'Getting Started',
					items: [
						{ label: 'Overview & Syntax Philosophy', slug: 'index' },
						{ label: 'Quickstart & Installation', slug: 'guides/quickstart' },
					],
				},
				{
					label: 'Language Syntax',
					items: [
						{ label: 'Core Syntax & Types', slug: 'syntax/core' },
						{ label: 'Control Flow & Match', slug: 'syntax/control-flow' },
						{ label: 'Functions & Closures', slug: 'syntax/functions' },
						{ label: 'Memory & Concurrency', slug: 'syntax/concurrency' },
					],
				},
				{
					label: 'Standard Library API',
					items: [
						{ label: 'std::core', slug: 'reference/std-core' },
						{ label: 'std::net (HTTP & Sockets)', slug: 'reference/std-net' },
						{ label: 'std::fs (File System)', slug: 'reference/std-fs' },
						{ label: 'std::async (Coroutines)', slug: 'reference/std-async' },
					],
				},
			],
		}),
	],
});
