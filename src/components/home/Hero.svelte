<script lang="ts">
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import { Button } from '#lib/components/ui/button/index.js';
	import { animate, prefersReducedMotion, stagger } from '#lib/animation';

	let root: HTMLElement;

	onMount(() => {
		if (!root || prefersReducedMotion()) return;

		const lines = root.querySelectorAll('[data-hero-line]');
		const fades = root.querySelectorAll('[data-hero-fade]');

		const headlineIn = animate(lines, {
			translateY: ['110%', '0%'],
			duration: 900,
			delay: stagger(90),
			ease: 'outExpo'
		});

		const contentIn = animate(fades, {
			opacity: [0, 1],
			translateY: [14, 0],
			duration: 700,
			delay: stagger(110, { start: 280 }),
			ease: 'outExpo'
		});

		return () => {
			headlineIn.revert();
			contentIn.revert();
		};
	});
</script>

<section class="bg-canvas">
	<div bind:this={root} class="mx-auto max-w-6xl px-4 pt-14 pb-20 sm:px-6 sm:pt-20 sm:pb-28">
		<h1
			class="max-w-4xl text-[clamp(2.6rem,5.4vw,4.75rem)] leading-[1] font-medium tracking-[-0.045em] text-ink"
		>
			<span class="block overflow-hidden pb-1">
				<span data-hero-line class="block">Private software,</span>
			</span>
			<span class="block overflow-hidden pb-1">
				<span data-hero-line class="block">built in the open.</span>
			</span>
		</h1>

		<p data-hero-fade class="mt-6 max-w-2xl text-[15px] leading-7 text-ink/80">
			K9Crypt is an open-source software company building tools for people who want privacy by
			default. We design encrypted applications and the libraries behind them, with an emphasis on
			local-first software, readable code, and security decisions you can verify yourself. Every
			release is public, MIT-licensed, and built to run on your own machine.
		</p>

		<div data-hero-fade class="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
			<Button href={resolve('/projects')} class="px-4">Browse projects</Button>
			<a
				href="https://github.com/K9Crypt"
				target="_blank"
				rel="noreferrer"
				class="text-[13px] font-medium text-ink underline decoration-hairline underline-offset-4 transition-colors hover:decoration-ink"
			>
				View source on Github
			</a>
		</div>
	</div>
</section>
