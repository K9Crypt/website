<script lang="ts">
	import Contact from '../components/home/Contact.svelte';
	import Hero from '../components/home/Hero.svelte';
	import { buildFaqPage, organizationNode, serializeJsonLd, websiteNode } from '#lib/seo';

	const jsonLd = serializeJsonLd([organizationNode, websiteNode, buildFaqPage()]);
</script>

<svelte:head>
	<!-- eslint-disable-next-line svelte/no-at-html-tags -->
	{@html `<script type="application/ld+json">${jsonLd}</script>`}
</svelte:head>

<Hero />
<Contact />
