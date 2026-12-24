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

	const canonical = $derived(
		`${SITE_URL}${page.url.pathname === '/' ? '/' : page.url.pathname.replace(/\/$/, '')}`
	);
	const ogImage = `${SITE_URL}/og/home.png`;
	const ogImageAlt = 'K9Crypt — Private software, built in the open.';
	const markdownUrl = `${SITE_URL}/index.md`;
</script>

<svelte:head>
	<title>{SITE_NAME}</title>
	<meta name="description" content={DEFAULT_DESCRIPTION} />
	<meta name="author" content={SITE_NAME} />
	<meta
		name="robots"
		content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"
	/>
	<link rel="canonical" href={canonical} />
	<link rel="alternate" type="text/plain" href={`${SITE_URL}/llms.txt`} title="llms.txt" />
	<link rel="alternate" type="text/markdown" href={markdownUrl} title="Markdown" />

	<meta property="og:type" content="website" />
	<meta property="og:site_name" content={SITE_NAME} />
	<meta property="og:locale" content="en_US" />
	<meta property="og:title" content={SITE_NAME} />
	<meta property="og:description" content={DEFAULT_DESCRIPTION} />
	<meta property="og:url" content={canonical} />
	<meta property="og:image" content={ogImage} />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta property="og:image:alt" content={ogImageAlt} />

	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:site" content="@k9crypt" />
	<meta name="twitter:creator" content="@k9crypt" />
	<meta name="twitter:title" content={SITE_NAME} />
	<meta name="twitter:description" content={DEFAULT_DESCRIPTION} />
	<meta name="twitter:image" content={ogImage} />
	<meta name="twitter:image:alt" content={ogImageAlt} />
</svelte:head>

<Navbar />
<main>
	{@render children()}
</main>
<Footer />
