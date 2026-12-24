<script lang="ts">
	import { onDestroy, tick } from 'svelte';
	import { browser } from '$app/env';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import Icon from '#lib/components/ui/icon.svelte';
	import { Button } from '#lib/components/ui/button/index.js';

	function prefersReducedMotion() {
		return browser && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	}

	type NavLink = {
		label: string;
		href: string;
		description: string;
		external?: boolean;
		section?: string;
	};

	const links: NavLink[] = [
		{
			label: 'Projects',
			href: resolve('/projects'),
			description: 'Secure tools built for everyday work'
		},
		{
			label: 'Contact',
			href: `${resolve('/')}#contact`,
			section: 'contact',
			description: 'Questions, reports, and collaborations'
		}
	];

	let open = $state(false);
	let visible = $state(false);
	let isMobile = $state(false);
	let scrolled = $state(false);
	let menuButton = $state<HTMLButtonElement | null>(null);
	let closeButton = $state<HTMLButtonElement | null>(null);

	const buttonVariant = $derived(isMobile ? 'secondary' : 'ghost');

	let closeTimer: ReturnType<typeof setTimeout> | null = null;
	let closeWaiters: Array<() => void> = [];

	function lockScroll() {
		if (!browser) return;
		document.documentElement.classList.add('menu-open');
	}

	function unlockScroll() {
		if (!browser) return;
		document.documentElement.classList.remove('menu-open');
	}

	function finishClose() {
		if (closeTimer) {
			clearTimeout(closeTimer);
			closeTimer = null;
		}

		visible = false;
		unlockScroll();

		for (const resolveClose of closeWaiters.splice(0)) {
			resolveClose();
		}
	}

	function openMenu() {
		if (open) return;

		if (closeTimer) {
			clearTimeout(closeTimer);
			closeTimer = null;
		}

		for (const resolveClose of closeWaiters.splice(0)) {
			resolveClose();
		}

		open = true;
		visible = true;
		lockScroll();
		void tick().then(() => closeButton?.focus());
	}

	function closeMenu(): Promise<void> {
		if (!open) {
			if (!visible) unlockScroll();
			return Promise.resolve();
		}

		open = false;
		menuButton?.focus();

		if (prefersReducedMotion()) {
			finishClose();
			return Promise.resolve();
		}

		return new Promise((resolveClose) => {
			closeWaiters.push(resolveClose);

			if (!closeTimer) {
				closeTimer = setTimeout(finishClose, 360);
			}
		});
	}

	function scrollToElement(target: HTMLElement) {
		const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - 64);
		window.scrollTo({ top, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
	}

	function handleNavClick(event: MouseEvent, link: NavLink) {
		if (link.external) {
			if (open) void closeMenu();
			return;
		}

		if (link.section === 'contact') {
			if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
				return;
			}

			event.preventDefault();

			void (async () => {
				if (open) await closeMenu();

				if (window.location.pathname !== '/') {
					await goto(resolve('/'));
					await tick();
				}

				const contact = document.getElementById('contact');

				if (contact) {
					history.replaceState(null, '', '/#contact');
					scrollToElement(contact);
				}
			})();

			return;
		}

		if (open) void closeMenu();
	}

	function handleKeydown(event: KeyboardEvent) {
		if (event.key === 'Escape' && open) {
			event.preventDefault();
			void closeMenu();
		}
	}

	$effect(() => {
		const onScroll = () => {
			scrolled = window.scrollY > 0;
		};

		onScroll();
		window.addEventListener('scroll', onScroll, { passive: true });
		return () => window.removeEventListener('scroll', onScroll);
	});

	$effect(() => {
		const query = window.matchMedia('(max-width: 767px)');

		const update = () => {
			isMobile = query.matches;
			if (!query.matches && open) void closeMenu();
		};

		update();
		query.addEventListener('change', update);
		return () => query.removeEventListener('change', update);
	});

	onDestroy(() => {
		if (closeTimer) clearTimeout(closeTimer);
		for (const resolveClose of closeWaiters.splice(0)) {
			resolveClose();
		}
		if (browser) document.documentElement.classList.remove('menu-open');
	});
</script>

<svelte:window onkeydown={handleKeydown} />

<header class={['sticky top-0 z-50 bg-canvas', scrolled && 'border-b border-hairline']}>
	<div class="relative mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
		<nav aria-label="Primary" class="hidden items-center gap-1 md:flex">
			{#each links as link (link.href)}
				<Button
					href={link.href}
					variant={buttonVariant}
					size="sm"
					target={link.external ? '_blank' : undefined}
					rel={link.external ? 'noreferrer' : undefined}
					onclick={(event: MouseEvent) => handleNavClick(event, link)}
					class="text-ink-muted hover:text-ink"
				>
					{link.label}
				</Button>
			{/each}
		</nav>

		<Button
			bind:ref={menuButton}
			type="button"
			variant={buttonVariant}
			size="sm"
			aria-expanded={open}
			aria-controls="site-menu"
			aria-haspopup="dialog"
			aria-label="Open menu"
			onclick={openMenu}
			class="text-ink-muted hover:text-ink md:hidden"
		>
			<Icon name="solar:hamburger-menu-bold" size="sm" />
			<span class="hidden sm:inline">Menu</span>
		</Button>

		<a
			href={resolve('/')}
			aria-label="K9Crypt home"
			class="absolute top-1/2 left-1/2 flex size-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center"
		>
			<img
				src="/assets/logos/k9crypt-white.png"
				alt="K9Crypt"
				class="block size-full object-contain"
			/>
		</a>

		<Button
			href="https://github.com/k9crypt"
			target="_blank"
			rel="external noreferrer"
			variant={buttonVariant}
			size="sm"
			aria-label="Github"
			class="text-ink-muted hover:text-ink"
		>
			<svg
				viewBox="0 0 16 16"
				fill="currentColor"
				aria-hidden="true"
				focusable="false"
				class="size-3.5 shrink-0"
			>
				<path
					d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z"
				/>
			</svg>
			<span class="hidden sm:inline">Github</span>
		</Button>
	</div>
</header>

<div
	id="site-menu"
	role="dialog"
	aria-modal="true"
	aria-label="Site menu"
	aria-hidden={!open}
	inert={!open}
	class={[
		'site-menu fixed inset-0 z-[100] flex flex-col bg-canvas',
		open && 'is-open',
		!visible && 'invisible'
	]}
>
	<div
		class="relative mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6"
	>
		<a
			href={resolve('/')}
			aria-label="K9Crypt home"
			onclick={() => void closeMenu()}
			class="flex size-8 items-center justify-center"
		>
			<img
				src="/assets/logos/k9crypt-white.png"
				alt="K9Crypt"
				class="block size-full object-contain"
			/>
		</a>

		<Button
			bind:ref={closeButton}
			type="button"
			variant={buttonVariant}
			size="sm"
			aria-label="Close menu"
			onclick={() => void closeMenu()}
			class="text-ink-muted hover:text-ink"
		>
			<Icon name="solar:close-circle-bold" size="sm" />
			<span>Close</span>
		</Button>
	</div>

	<nav
		aria-label="Primary mobile"
		class="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-2.5 px-4 pb-4 sm:gap-3 sm:px-6 sm:pb-6"
	>
		{#each links as link, index (link.href)}
			<div class="flex min-h-0 flex-1 overflow-hidden">
				<div class="site-menu-item flex w-full" style={`--menu-delay: ${60 + index * 55}ms`}>
					<Button
						href={link.href}
						variant={buttonVariant}
						size="sm"
						target={link.external ? '_blank' : undefined}
						rel={link.external ? 'noreferrer' : undefined}
						onclick={(event: MouseEvent) => handleNavClick(event, link)}
						class="group flex h-full w-full flex-col items-stretch justify-between gap-0 rounded-xl border-hairline px-4 py-4 text-left whitespace-normal sm:px-5 sm:py-5"
					>
						<span class="flex w-full justify-end">
							<span
								class="flex size-8 items-center justify-center rounded-lg border border-hairline bg-recessed text-ink-muted shadow-field transition-colors group-hover:border-strong group-hover:text-volt"
							>
								<Icon
									name={link.external ? 'solar:arrow-right-up-bold' : 'solar:arrow-right-bold'}
									size="sm"
								/>
							</span>
						</span>

						<span class="flex flex-col gap-1.5">
							<span
								class="text-[clamp(1.75rem,8vw,2.5rem)] leading-none font-medium tracking-[-0.03em] text-ink transition-colors group-hover:text-volt"
							>
								{link.label}
							</span>
							<span class="text-xs leading-5 text-ink-muted">{link.description}</span>
						</span>
					</Button>
				</div>
			</div>
		{/each}
	</nav>
</div>

<style>
	.site-menu {
		clip-path: circle(0% at 32px 32px);
		opacity: 0;
		pointer-events: none;
		transition:
			clip-path 380ms cubic-bezier(0.22, 1, 0.36, 1),
			opacity 200ms ease;
	}

	.site-menu.is-open {
		clip-path: circle(150% at 32px 32px);
		opacity: 1;
		pointer-events: auto;
	}

	.site-menu-item {
		transform: translateY(110%);
		opacity: 0;
		transition:
			transform 460ms cubic-bezier(0.22, 1, 0.36, 1),
			opacity 240ms ease;
		transition-delay: var(--menu-delay, 60ms);
	}

	.site-menu.is-open .site-menu-item {
		transform: translateY(0);
		opacity: 1;
	}

	.site-menu:not(.is-open) .site-menu-item {
		transition-duration: 180ms;
		transition-delay: 0ms;
	}

	@media (prefers-reduced-motion: reduce) {
		.site-menu,
		.site-menu-item {
			transition-duration: 0.01ms;
			transition-delay: 0ms;
		}
	}
</style>
