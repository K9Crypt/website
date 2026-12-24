<script lang="ts">
	import { onMount } from 'svelte';
	import { EMAIL, SOCIALS } from '#lib/contact';
	import { animate, prefersReducedMotion, stagger } from '#lib/animation';

	let root: HTMLElement;

	onMount(() => {
		if (!root || prefersReducedMotion()) return;

		const reveals = Array.from(root.querySelectorAll<HTMLElement>('[data-contact-reveal]'));

		for (const element of reveals) {
			element.style.opacity = '0';
			element.style.transform = 'translateY(18px)';
		}

		const animation = animate(reveals, {
			opacity: [0, 1],
			translateY: [18, 0],
			duration: 700,
			delay: stagger(80),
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
</script>

<section id="contact" class="scroll-mt-16 border-b border-hairline bg-canvas">
	<div class="mx-auto max-w-6xl px-4 sm:px-6">
		<div bind:this={root} class="border-t border-dashed border-hairline py-20 sm:py-24">
			<div class="max-w-2xl">
				<h2
					data-contact-reveal
					class="text-[clamp(2.4rem,5vw,4rem)] leading-[0.98] font-medium tracking-[-0.045em] text-ink"
				>
					Get in touch.
				</h2>

				<p data-contact-reveal class="mt-5 max-w-xl text-[15px] leading-7 text-ink/80">
					Have a question about our software, a security report, or a collaboration? Email us
					directly, or find K9Crypt on the platforms below.
				</p>
			</div>

			<a
				data-contact-reveal
				href={`mailto:${EMAIL}`}
				class="group mt-10 block border-t border-b border-hairline py-6 sm:py-8"
			>
				<span
					class="font-mono text-[clamp(2rem,5.8vw,4.25rem)] leading-none font-medium tracking-[-0.05em] break-all text-ink underline decoration-transparent underline-offset-[0.14em] transition-colors group-hover:decoration-hairline"
				>
					{EMAIL}
				</span>
			</a>

			<div class="grid border-b border-hairline sm:grid-cols-3">
				{#each SOCIALS as social, index (social.label)}
					<a
						data-contact-reveal
						href={social.href}
						target="_blank"
						rel="external noreferrer"
						class={[
							'group flex flex-col gap-2 py-5',
							index > 0 && 'border-t border-hairline sm:border-t-0 sm:border-l sm:pl-6'
						]}
					>
						<span class="text-xs text-ink-muted">{social.label}</span>
						<span
							class="w-fit font-mono text-[13px] font-medium text-ink underline decoration-transparent underline-offset-4 transition-colors group-hover:decoration-ink"
						>
							{social.display}
						</span>
					</a>
				{/each}
			</div>
		</div>
	</div>
</section>
