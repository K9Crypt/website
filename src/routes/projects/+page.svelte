<script lang="ts">
	import type { PageProps } from './$types';
	import Projects from '../../components/home/Projects.svelte';
	import {
		PROJECTS_BREADCRUMB_ID,
		PROJECTS_URL,
		SITE_URL,
		WEBSITE_ID,
		buildProjectsBreadcrumb,
		organizationNode,
		serializeJsonLd,
		websiteNode
	} from '#lib/seo';

	let { data }: PageProps = $props();

	const jsonLd = $derived(
		serializeJsonLd([
			organizationNode,
			websiteNode,
			{
				'@type': 'CollectionPage',
				name: 'Projects — K9Crypt',
				url: PROJECTS_URL,
				description: 'Public repositories from the K9Crypt GitHub organization.',
				isPartOf: {
					'@type': 'WebSite',
					'@id': WEBSITE_ID,
					name: 'K9Crypt',
					url: SITE_URL
				},
				breadcrumb: {
					'@id': PROJECTS_BREADCRUMB_ID
				},
				mainEntity: {
					'@type': 'ItemList',
					numberOfItems: data.projects.length,
					itemListElement: data.projects.map((project, index) => ({
						'@type': 'ListItem',
						position: index + 1,
						item: {
							'@type': 'SoftwareSourceCode',
							name: project.name,
							description: project.description,
							codeRepository: project.url,
							...(project.language ? { programmingLanguage: project.language } : {}),
							...(project.license
								? { license: `https://spdx.org/licenses/${project.license}.html` }
								: {})
						}
					}))
				}
			},
			buildProjectsBreadcrumb()
		])
	);
</script>

<svelte:head>
	<!-- eslint-disable-next-line svelte/no-at-html-tags -->
	{@html `<script type="application/ld+json">${jsonLd}</script>`}
</svelte:head>

<Projects projects={data.projects} error={data.error} />
