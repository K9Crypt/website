<script lang="ts">
	import { resolve } from '$app/paths';
	import { SOCIALS } from '#lib/contact';

	const currentYear = new Date().getFullYear();
</script>

<footer class="bg-panel">
	<div class="mx-auto max-w-6xl px-4 py-10 sm:px-6">
		<div class="flex flex-col gap-8 sm:flex-row sm:items-center sm:justify-between">
			<a href={resolve('/')} class="flex w-fit items-center gap-3" aria-label="K9Crypt home">
				<img
					src="/assets/logos/k9crypt-white.png"
					alt="K9Crypt"
					class="block size-9 object-contain"
				/>
				<span class="text-[15px] font-medium text-ink">K9Crypt</span>
			</a>

			<nav aria-label="Social media" class="flex flex-wrap items-center gap-x-6 gap-y-2">
				{#each SOCIALS as social (social.label)}
					<a
						href={social.href}
						target="_blank"
						rel="external noreferrer"
						class="text-[13px] font-medium text-ink-muted underline decoration-transparent underline-offset-4 transition-colors hover:text-ink hover:decoration-hairline"
					>
						{social.label}
					</a>
				{/each}
			</nav>
		</div>

		<div
			class="mt-8 flex flex-col gap-2 border-t border-hairline pt-5 text-xs text-ink-muted sm:flex-row sm:items-center sm:justify-between"
		>
			<span>© 2024 - {currentYear} K9Crypt</span>
			<span>
				Made with ♥ by
				<a
					href="https://github.com/pimatis"
					target="_blank"
					rel="external noreferrer"
					class="text-ink-muted underline decoration-transparent underline-offset-4 transition-colors hover:text-volt hover:decoration-volt"
				>
					Pimatis
				</a>
			</span>
		</div>
	</div>
</footer>
