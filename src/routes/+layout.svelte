<script lang="ts">
	import './layout.css';
	import { untrack } from 'svelte';
	import { addCollection } from '@iconify/svelte';
	import { page } from '$app/state';
	import Footer from '../components/home/Footer.svelte';
	import Navbar from '../components/home/Navbar.svelte';
	import type { LayoutProps } from './$types';

	const SITE_URL = 'https://k9crypt.xyz';
	const SITE_NAME = 'K9Crypt';
	const DEFAULT_DESCRIPTION =
		'K9Crypt is an open-source software company building encrypted applications, libraries, and developer tools for private computing.';

	let { children, data }: LayoutProps = $props();

	untrack(() => {
		if (data.solarIcons) {
			addCollection(data.solarIcons);
		}
	});

	type ProjectHead = {
		project?: {
			name: string;
			description: string;
		};
	};

	const pathname = $derived(page.url.pathname);
	const isProjectsPage = $derived(pathname === '/projects');
	const project = $derived(
		pathname.startsWith('/projects/') ? (page.data as ProjectHead).project : undefined
	);
	const title = $derived(
		project
			? `${project.name} — ${SITE_NAME}`
			: isProjectsPage
				? `Projects — ${SITE_NAME}`
				: SITE_NAME
	);
	const description = $derived(
		project
			? project.description
			: isProjectsPage
				? 'Explore the public repositories of K9Crypt: encrypted applications, libraries, and developer tools built in the open.'
				: DEFAULT_DESCRIPTION
	);
	const canonical = $derived(
		`${SITE_URL}${page.url.pathname === '/' ? '/' : page.url.pathname.replace(/\/$/, '')}`
	);
	const ogImage = $derived(
		project
			? `${SITE_URL}/og/${encodeURIComponent(project.name)}.png`
			: isProjectsPage
				? `${SITE_URL}/og/projects.png`
				: `${SITE_URL}/og/home.png`
	);
	const ogImageAlt = $derived(
		project
			? `${project.name} — ${project.description}`
			: isProjectsPage
				? 'K9Crypt — Open-source projects built in the open'
				: 'K9Crypt — Private software, built in the open.'
	);
	const markdownUrl = $derived(
		project
			? `${SITE_URL}/projects/${encodeURIComponent(project.name)}.md`
			: isProjectsPage
				? `${SITE_URL}/projects.md`
				: `${SITE_URL}/index.md`
	);
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	<meta name="author" content={SITE_NAME} />
	<meta
		name="robots"
		content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"
	/>
	<link rel="canonical" href={canonical} />
	<link rel="alternate" type="text/plain" href={`${SITE_URL}/llms.txt`} title="llms.txt" />
	<link rel="alternate" type="text/markdown" href={markdownUrl} title="Markdown" />
	<link
		rel="alternate"
		type="application/atom+xml"
		title="K9Crypt releases"
		href={`${SITE_URL}/feed.xml`}
	/>

	<meta property="og:type" content="website" />
	<meta property="og:site_name" content={SITE_NAME} />
	<meta property="og:locale" content="en_US" />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:url" content={canonical} />
	<meta property="og:image" content={ogImage} />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta property="og:image:alt" content={ogImageAlt} />

	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:site" content="@k9crypt" />
	<meta name="twitter:creator" content="@k9crypt" />
	<meta name="twitter:title" content={title} />
	<meta name="twitter:description" content={description} />
	<meta name="twitter:image" content={ogImage} />
	<meta name="twitter:image:alt" content={ogImageAlt} />
</svelte:head>

<Navbar />
<main>
	{@render children()}
</main>
<Footer />
