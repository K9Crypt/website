<script lang="ts">
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import type { PageProps } from './$types';
	import Icon from '#lib/components/ui/icon.svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import { animate, prefersReducedMotion, stagger } from '#lib/animation';
	import { buildProjectJsonLd, organizationNode, serializeJsonLd, websiteNode } from '#lib/seo';

	let { data }: PageProps = $props();

	const project = $derived(data.project);
	const jsonLd = $derived(
		serializeJsonLd([organizationNode, websiteNode, ...buildProjectJsonLd(project)])
	);

	const dateFormatter = new Intl.DateTimeFormat('en', {
		month: 'short',
		day: 'numeric',
		year: 'numeric',
		timeZone: 'UTC'
	});
	const pushedLabel = $derived(
		project.pushedAt ? dateFormatter.format(new Date(project.pushedAt)) : '—'
	);
	const issueUrl = $derived(`https://github.com/K9Crypt/${project.name}/issues/new`);

	let root: HTMLElement;

	onMount(() => {
		if (!root || prefersReducedMotion()) return;

		const reveals = Array.from(root.querySelectorAll<HTMLElement>('[data-project-reveal]'));

		for (const element of reveals) {
			element.style.opacity = '0';
			element.style.transform = 'translateY(12px)';
		}

		const animation = animate(reveals, {
			opacity: [0, 1],
			translateY: [12, 0],
			duration: 600,
			delay: stagger(60),
			ease: 'outExpo'
		});

		return () => {
			animation.revert();
		};
	});
</script>

<svelte:head>
	<!-- eslint-disable-next-line svelte/no-at-html-tags -->
	{@html `<script type="application/ld+json">${jsonLd}</script>`}
</svelte:head>

<section bind:this={root} class="bg-canvas">
	<div class="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
		<div
			data-project-reveal
			class="flex flex-wrap items-center justify-between gap-3 text-xs text-ink-muted"
		>
			<a
				href={resolve('/projects')}
				class="font-medium text-ink underline decoration-hairline underline-offset-4 transition-colors hover:decoration-ink"
			>
				← All projects
			</a>

			<nav aria-label="Breadcrumb" class="flex flex-wrap items-center gap-2">
				<a
					href={resolve('/')}
					class="underline decoration-transparent underline-offset-4 transition-colors hover:text-ink hover:decoration-hairline"
				>
					Home
				</a>
				<span aria-hidden="true">→</span>
				<a
					href={resolve('/projects')}
					class="underline decoration-transparent underline-offset-4 transition-colors hover:text-ink hover:decoration-hairline"
				>
					Projects
				</a>
				<span aria-hidden="true">→</span>
				<span class="font-mono text-ink">{project.name}</span>
			</nav>
		</div>

		<div class="mt-8 border-t border-dashed border-hairline pt-8 sm:pt-10">
			<div data-project-reveal class="max-w-3xl">
				<p class="font-mono text-xs break-all text-ink-muted">
					github.com/K9Crypt/{project.name}
				</p>
				<h1
					class="mt-3 font-mono text-[clamp(2.25rem,5vw,3.75rem)] leading-[1.02] font-medium tracking-[-0.045em] break-words text-ink"
				>
					{project.name}
				</h1>
				<p class="mt-5 max-w-2xl text-[15px] leading-7 text-ink/80">
					{project.description}
				</p>
			</div>

			<div
				data-project-reveal
				class="mt-8 grid grid-cols-1 gap-x-8 gap-y-2.5 border-t border-hairline pt-5 text-xs sm:flex sm:flex-wrap sm:items-center sm:gap-y-3"
			>
				<div class="flex items-center gap-2">
					<span class="text-ink-muted">Language</span>
					<span class="font-mono text-ink">{project.language ?? '—'}</span>
				</div>
				<div class="flex items-center gap-2">
					<span class="text-ink-muted">License</span>
					<span class="font-mono text-ink">{project.license ?? 'No license'}</span>
				</div>
				<div class="flex items-center gap-2">
					<span class="text-ink-muted">Updated</span>
					<span class="font-mono text-ink">{pushedLabel}</span>
				</div>
				{#if project.stars > 0}
					<div class="flex items-center gap-2">
						<span class="text-ink-muted">Stars</span>
						<span class="font-mono text-ink tabular-nums">{project.stars}</span>
					</div>
				{/if}
			</div>

			<div data-project-reveal class="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
				<Button href={project.url} target="_blank" rel="external noreferrer" size="sm" class="px-3">
					View on Github
					<Icon name="solar:arrow-right-up-bold" size="sm" />
				</Button>

				<a
					href={issueUrl}
					target="_blank"
					rel="external noreferrer"
					class="text-[13px] font-medium text-ink underline decoration-hairline underline-offset-4 transition-colors hover:decoration-ink"
				>
					Report an issue
				</a>
			</div>
		</div>

		<div data-project-reveal class="mt-10 sm:mt-12">
			<div class="flex items-center justify-between gap-4 border-b border-hairline pb-3">
				<h2 class="text-[13px] font-medium text-ink">README</h2>
				<span class="font-mono text-xs text-ink-muted">{project.name}</span>
			</div>

			<div class="mt-5 rounded-xl border border-hairline bg-panel p-5 sm:p-8 lg:p-10">
				{#if data.readme.html}
					<div class="readme">
						<!-- eslint-disable-next-line svelte/no-at-html-tags -->
						{@html data.readme.html}
					</div>
				{:else if data.readme.error}
					<p class="text-[13px] leading-6 text-ink-muted">{data.readme.error}</p>
				{:else}
					<p class="text-[13px] leading-6 text-ink-muted">
						No README is available for this repository.
					</p>
				{/if}
			</div>
		</div>

		<div data-project-reveal class="mt-12 border-t border-dashed border-hairline pt-6">
			<nav aria-label="Project navigation" class="grid gap-3 sm:grid-cols-2">
				{#if data.prev}
					<a
						href={resolve('/projects/[slug]', { slug: data.prev.name })}
						class="group rounded-xl border border-hairline bg-panel px-4 py-4 transition-colors hover:border-strong"
					>
						<span class="text-xs text-ink-muted">← Previous project</span>
						<span class="mt-1 block font-mono text-[15px] font-medium text-ink">
							{data.prev.name}
						</span>
						<span class="mt-1 line-clamp-1 text-xs text-ink-muted">
							{data.prev.description}
						</span>
					</a>
				{:else}
					<span class="hidden sm:block" aria-hidden="true"></span>
				{/if}

				{#if data.next}
					<a
						href={resolve('/projects/[slug]', { slug: data.next.name })}
						class={[
							'group rounded-xl border border-hairline bg-panel px-4 py-4 transition-colors hover:border-strong',
							!data.prev && 'sm:col-start-2 sm:text-right'
						]}
					>
						<span class="text-xs text-ink-muted">Next project →</span>
						<span class="mt-1 block font-mono text-[15px] font-medium text-ink">
							{data.next.name}
						</span>
						<span class="mt-1 line-clamp-1 text-xs text-ink-muted">
							{data.next.description}
						</span>
					</a>
				{/if}
			</nav>

			<div class="mt-5 flex justify-center">
				<a
					href={resolve('/projects')}
					class="text-[13px] font-medium text-ink underline decoration-hairline underline-offset-4 transition-colors hover:decoration-ink"
				>
					Browse all projects
				</a>
			</div>
		</div>
	</div>
</section>
