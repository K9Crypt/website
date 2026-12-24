<script lang="ts">
	import { onDestroy, onMount, tick } from 'svelte';
	import { resolve } from '$app/paths';
	import { Button } from '#lib/components/ui/button/index.js';
	import { animate, prefersReducedMotion, stagger } from '#lib/animation';
	import type { Project } from '#lib/projects';

	type Props = {
		projects: Project[];
		error?: string | null;
	};

	let { projects, error = null }: Props = $props();

	const PAGE_SIZE = 5;

	let root: HTMLElement;
	let page = $state(0);
	let animating = $state(false);
	let stage = $state<HTMLDivElement | null>(null);
	let activeAnimation: ReturnType<typeof animate> | null = null;

	const pages = $derived(
		Array.from({ length: Math.ceil(projects.length / PAGE_SIZE) }, (_, index) =>
			projects.slice(index * PAGE_SIZE, (index + 1) * PAGE_SIZE)
		)
	);
	const totalPages = $derived(pages.length);
	const currentProjects = $derived(pages[page] ?? []);
	const featured = $derived(currentProjects[0]);
	const secondary = $derived(currentProjects.slice(1));

	function formatPage(value: number) {
		return String(value).padStart(2, '0');
	}

	async function goToPage(next: number) {
		if (animating || !stage || next === page || next < 0 || next >= totalPages) return;

		if (prefersReducedMotion()) {
			page = next;
			return;
		}

		const direction = next > page ? 1 : -1;
		animating = true;

		try {
			activeAnimation = animate(stage, {
				opacity: [1, 0],
				translateX: [0, direction * -48],
				duration: 180,
				ease: 'inQuad'
			});
			await activeAnimation;

			page = next;
			await tick();

			activeAnimation = animate(stage, {
				opacity: [0, 1],
				translateX: [direction * 48, 0],
				duration: 420,
				ease: 'outExpo'
			});
			await activeAnimation;
		} finally {
			activeAnimation = null;
			animating = false;
		}
	}

	onMount(() => {
		if (!root || prefersReducedMotion()) return;

		const reveals = Array.from(root.querySelectorAll<HTMLElement>('[data-projects-reveal]'));

		for (const element of reveals) {
			element.style.opacity = '0';
			element.style.transform = 'translateY(18px)';
		}

		const animation = animate(reveals, {
			opacity: [0, 1],
			translateY: [18, 0],
			duration: 700,
			delay: stagger(85),
			ease: 'outExpo',
			autoplay: false
		});

		const observer = new IntersectionObserver(
			(entries) => {
				if (!entries.some((entry) => entry.isIntersecting)) return;
				observer.disconnect();
				animation.play();
			},
			{ threshold: 0.15 }
		);

		observer.observe(root);

		return () => {
			observer.disconnect();
			animation.revert();
		};
	});

	onDestroy(() => {
		activeAnimation?.cancel();
	});
</script>

<section id="projects" bind:this={root} class="scroll-mt-16 border-b border-hairline bg-canvas">
	<div class="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:py-28">
		<div class="mx-auto max-w-2xl text-center">
			<h2
				data-projects-reveal
				class="text-[clamp(2.25rem,4.4vw,3.5rem)] leading-[1] font-medium tracking-[-0.045em] text-ink"
			>
				Open-source projects
			</h2>
			<p data-projects-reveal class="mt-5 text-[15px] leading-7 text-ink/80">
				A living index of what we build in public, pulled straight from the K9Crypt GitHub
				organization.
			</p>
		</div>

		<div data-projects-reveal class="mt-12">
			{#if error && projects.length === 0}
				<div class="mx-auto max-w-xl rounded-xl border border-hairline bg-panel p-6 text-center">
					<p class="text-[13px] leading-6 text-ink-muted">{error}</p>
					<a
						href="https://github.com/K9Crypt"
						target="_blank"
						rel="noreferrer"
						class="mt-3 inline-block text-[13px] font-medium text-ink underline decoration-hairline underline-offset-4 transition-colors hover:decoration-ink"
					>
						Open K9Crypt on GitHub
					</a>
				</div>
			{:else if featured}
				<div class="overflow-hidden">
					<div bind:this={stage} aria-busy={animating}>
						<div class="grid gap-4 lg:grid-cols-12">
							<a
								href={resolve('/projects/[slug]', { slug: featured.name })}
								class="group flex min-h-[340px] flex-col justify-between rounded-xl border border-hairline bg-panel p-6 transition-colors hover:border-strong sm:p-8 lg:col-span-7"
							>
								<div>
									<div class="flex items-center justify-between gap-4 text-xs text-ink-muted">
										<span>{featured.language ?? 'Repository'}</span>
										<span>{featured.license ?? 'No license'}</span>
									</div>

									<h3
										class="mt-8 font-mono text-[clamp(2rem,4vw,3.25rem)] leading-[1.05] font-medium tracking-[-0.04em] break-words text-ink"
									>
										{featured.name}
									</h3>

									<p class="mt-4 max-w-xl text-[15px] leading-7 text-ink/75">
										{featured.description}
									</p>
									<p class="mt-3 font-mono text-xs break-all text-ink-muted">
										github.com/K9Crypt/{featured.name}
									</p>
								</div>

								<div
									class="mt-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-3 text-xs text-ink-muted"
								>
									<div class="flex flex-wrap gap-x-6 gap-y-1">
										<span>{featured.stars} stars</span>
										<span>{featured.forks} forks</span>
										<span>{featured.updatedLabel}</span>
									</div>
									<span
										class="text-[13px] font-medium text-ink underline decoration-hairline underline-offset-4 transition-colors group-hover:decoration-ink"
									>
										View project
									</span>
								</div>
							</a>

							<div
								class={[
									'grid gap-4 lg:col-span-5',
									secondary.length > 2 ? 'sm:grid-cols-2' : 'grid-cols-1'
								]}
							>
								{#each secondary as project (project.name)}
									<a
										href={resolve('/projects/[slug]', { slug: project.name })}
										class="group flex flex-col justify-between rounded-xl border border-hairline bg-panel p-4 transition-colors hover:border-strong"
									>
										<div>
											<div class="flex items-baseline justify-between gap-2">
												<h3 class="font-mono text-[15px] leading-5 font-medium text-ink">
													{project.name}
												</h3>
												<span class="shrink-0 text-xs text-ink-muted">
													{project.language ?? 'Repo'}
												</span>
											</div>
											<p class="mt-2 line-clamp-3 text-[13px] leading-5 text-ink-muted">
												{project.description}
											</p>
										</div>
										<div
											class="mt-4 flex items-center justify-between gap-2 text-xs text-ink-muted"
										>
											<span>{project.license ?? 'No license'}</span>
											<span>{project.updatedLabel}</span>
										</div>
									</a>
								{/each}
							</div>
						</div>
					</div>
				</div>

				{#if totalPages > 1}
					<div class="mt-6 flex items-center justify-between gap-4">
						<span class="font-mono text-xs text-ink-muted" aria-live="polite">
							{formatPage(page + 1)} / {formatPage(totalPages)}
						</span>

						<div class="flex items-center gap-2">
							<Button
								type="button"
								variant="outline"
								size="sm"
								disabled={page === 0 || animating}
								onclick={() => void goToPage(page - 1)}
							>
								Previous
							</Button>
							<Button
								type="button"
								variant="outline"
								size="sm"
								disabled={page === totalPages - 1 || animating}
								onclick={() => void goToPage(page + 1)}
							>
								Next
							</Button>
						</div>
					</div>
				{/if}
			{:else}
				<p class="text-center text-[13px] text-ink-muted">No public repositories found.</p>
			{/if}
		</div>
	</div>
</section>
