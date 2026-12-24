<script lang="ts">
	import { onDestroy, tick } from 'svelte';
	import { browser } from '$app/env';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import Icon from '#lib/components/ui/icon.svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import { animate, createTimeline, prefersReducedMotion, stagger } from '#lib/animation';

	type NavLink = {
		label: string;
		href: string;
		description: string;
		section?: 'projects' | 'contact';
	};

	const links: NavLink[] = [
		{
			label: 'Projects',
			href: resolve('/projects'),
			section: 'projects',
			description: 'Open-source tools built in the open'
		},
		{
			label: 'Contact',
			href: `${resolve('/')}#contact`,
			section: 'contact',
			description: 'Questions, reports, and collaborations'
		}
	];

	let open = $state(false);
	let mounted = $state(false);
	let isMobile = $state(false);
	let scrolled = $state(false);
	let menuButton = $state<HTMLButtonElement | null>(null);
	let closeButton = $state<HTMLButtonElement | null>(null);
	let overlay = $state<HTMLDivElement | null>(null);

	const buttonVariant = $derived(isMobile ? 'secondary' : 'ghost');

	let openTimeline: ReturnType<typeof createTimeline> | null = null;
	let closeTimeline: ReturnType<typeof createTimeline> | null = null;
	let closePromise: Promise<void> | null = null;
	let closeWaiters: Array<() => void> = [];

	function lockScroll() {
		if (!browser) return;
		document.documentElement.classList.add('menu-open');
	}

	function unlockScroll() {
		if (!browser) return;
		document.documentElement.classList.remove('menu-open');
	}

	function menuItems(): HTMLElement[] {
		return overlay ? Array.from(overlay.querySelectorAll<HTMLElement>('[data-menu-item]')) : [];
	}

	function cancelAnimations() {
		openTimeline?.cancel();
		closeTimeline?.cancel();
		openTimeline = null;
		closeTimeline = null;
	}

	function resolveCloseWaiters() {
		for (const resolveClose of closeWaiters.splice(0)) resolveClose();
	}

	function finishClose() {
		cancelAnimations();
		mounted = false;
		open = false;
		closePromise = null;
		unlockScroll();
		resolveCloseWaiters();
	}

	function openMenu() {
		if (open) return;

		cancelAnimations();
		resolveCloseWaiters();
		closePromise = null;

		open = true;
		mounted = true;
		lockScroll();

		void tick().then(() => {
			if (!open || !overlay) return;

			closeButton?.focus({ preventScroll: true });
			const items = menuItems();

			if (prefersReducedMotion()) {
				overlay.style.transform = 'translateY(0)';
				for (const item of items) {
					item.style.opacity = '1';
					item.style.transform = 'none';
				}
				return;
			}

			openTimeline = createTimeline({
				onComplete: () => {
					openTimeline = null;
				}
			});
			openTimeline
				.add(overlay, { translateY: ['-100%', '0%'], duration: 420, ease: 'outExpo' }, 0)
				.add(
					items,
					{
						opacity: [0, 1],
						translateY: [20, 0],
						duration: 500,
						delay: stagger(55),
						ease: 'outExpo'
					},
					110
				);
		});
	}

	function closeMenu({ restoreFocus = true } = {}): Promise<void> {
		if (!open && !mounted) return Promise.resolve();
		if (closePromise) return closePromise;

		open = false;

		if (!mounted || !overlay) {
			unlockScroll();
			if (restoreFocus) menuButton?.focus({ preventScroll: true });
			return Promise.resolve();
		}

		const promise = new Promise<void>((resolveClose) => {
			closeWaiters.push(resolveClose);
		});
		closePromise = promise;

		if (prefersReducedMotion()) {
			finishClose();
			if (restoreFocus) menuButton?.focus({ preventScroll: true });
			return promise;
		}

		cancelAnimations();
		const items = menuItems();

		closeTimeline = createTimeline({
			onComplete: () => {
				finishClose();
				if (restoreFocus) menuButton?.focus({ preventScroll: true });
			}
		});
		closeTimeline
			.add(
				items,
				{
					opacity: 0,
					translateY: 10,
					duration: 150,
					delay: stagger(12),
					ease: 'inQuad'
				},
				0
			)
			.add(overlay, { translateY: '-100%', duration: 300, ease: 'inOutQuad' }, 55);

		return promise;
	}

	function scrollToContact() {
		const contact = document.getElementById('contact');
		if (!contact) return;

		const top = Math.max(0, contact.getBoundingClientRect().top + window.scrollY - 56);

		if (prefersReducedMotion()) {
			window.scrollTo(0, top);
			history.replaceState(null, '', '/#contact');
			return;
		}

		const state = { y: window.scrollY };
		const distance = Math.abs(top - state.y);

		animate(state, {
			y: top,
			duration: Math.min(850, Math.max(420, distance * 0.4)),
			ease: 'inOutQuad',
			onUpdate: () => window.scrollTo(0, state.y),
			onComplete: () => history.replaceState(null, '', '/#contact')
		});
	}

	function handleNavClick(event: MouseEvent, link: NavLink) {
		if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
			return;
		}

		if (link.section === 'projects') {
			if (!open) return;
			event.preventDefault();
			void closeMenu({ restoreFocus: false });
			void goto(resolve('/projects'));
			return;
		}

		if (link.section === 'contact') {
			event.preventDefault();

			void (async () => {
				const onHome = window.location.pathname === '/';
				const wasOpen = open;

				if (!onHome) {
					if (wasOpen) void closeMenu({ restoreFocus: false });
					await goto(resolve('/'));
					await tick();
				} else if (wasOpen) {
					await closeMenu({ restoreFocus: false });
				}

				scrollToContact();
			})();
		}
	}

	function handleKeydown(event: KeyboardEvent) {
		if (!open || !overlay) return;

		if (event.key === 'Escape') {
			event.preventDefault();
			void closeMenu();
			return;
		}

		if (event.key !== 'Tab') return;

		const focusable = Array.from(
			overlay.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')
		).filter((element) => element.offsetParent !== null);

		if (!focusable.length) return;

		const first = focusable[0];
		const last = focusable[focusable.length - 1];
		const active = document.activeElement;

		if (event.shiftKey && (active === first || !overlay.contains(active))) {
			event.preventDefault();
			last.focus();
		} else if (!event.shiftKey && (active === last || !overlay.contains(active))) {
			event.preventDefault();
			first.focus();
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
		cancelAnimations();
		resolveCloseWaiters();
		if (browser) document.documentElement.classList.remove('menu-open');
	});
</script>

<svelte:window onkeydown={handleKeydown} />

<header class={['sticky top-0 z-50 bg-canvas', scrolled && 'border-b border-hairline']}>
	<div class="relative mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
		<nav aria-label="Primary" class="hidden items-center gap-1 md:flex">
			{#each links as link (link.label)}
				<Button
					href={link.href}
					variant={buttonVariant}
					size="sm"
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
			variant="secondary"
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

{#if mounted}
	<div
		id="site-menu"
		bind:this={overlay}
		role="dialog"
		aria-modal="true"
		aria-label="Site menu"
		aria-hidden={!open}
		inert={!open}
		class={[
			'menu-shell fixed inset-0 z-[100] flex flex-col overflow-hidden bg-canvas select-none',
			!open && 'pointer-events-none'
		]}
	>
		<div
			data-menu-item
			class="menu-item mx-auto flex h-14 w-full max-w-6xl shrink-0 items-center justify-between px-4 sm:px-6"
		>
			<a
				href={resolve('/')}
				aria-label="K9Crypt home"
				onclick={() => {
					if (open) void closeMenu({ restoreFocus: false });
				}}
				class="flex size-8 items-center justify-center rounded-lg outline-none"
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
				variant="secondary"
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
			class="mx-auto flex min-h-0 w-full max-w-6xl flex-1 flex-col justify-center overflow-y-auto px-4 py-4 sm:px-6"
		>
			<div class="border-t border-hairline">
				<!-- eslint-disable svelte/no-navigation-without-resolve -- hrefs are already resolved; Contact appends a hash fragment -->
				{#each links as link (link.label)}
					<a
						data-menu-item
						href={link.href}
						onclick={(event: MouseEvent) => handleNavClick(event, link)}
						class="menu-item group flex touch-manipulation items-center justify-between gap-4 border-b border-hairline py-5 transition-colors outline-none [-webkit-tap-highlight-color:transparent] active:bg-surface-hover sm:py-6"
					>
						<span class="flex min-w-0 flex-col gap-1.5">
							<span
								class="text-[clamp(2.25rem,10vw,3.75rem)] leading-[0.95] font-medium tracking-[-0.045em] text-ink transition-colors group-hover:text-volt group-focus-visible:text-volt group-active:text-volt"
							>
								{link.label}
							</span>
							<span class="text-xs leading-5 text-ink-muted">{link.description}</span>
						</span>
						<span
							class="flex size-8 shrink-0 items-center justify-center rounded-lg border border-hairline bg-recessed text-ink-muted shadow-field transition-colors group-hover:border-strong group-hover:text-volt group-active:border-strong group-active:text-volt"
						>
							<Icon name="solar:arrow-right-bold" size="sm" />
						</span>
					</a>
				{/each}
				<!-- eslint-enable svelte/no-navigation-without-resolve -->

				<a
					data-menu-item
					href="https://github.com/k9crypt"
					target="_blank"
					rel="external noreferrer"
					onclick={() => {
						if (open) void closeMenu({ restoreFocus: false });
					}}
					class="menu-item group flex touch-manipulation items-center justify-between gap-4 border-b border-hairline py-5 transition-colors outline-none [-webkit-tap-highlight-color:transparent] active:bg-surface-hover sm:py-6"
				>
					<span class="flex min-w-0 flex-col gap-1.5">
						<span
							class="text-[clamp(2.25rem,10vw,3.75rem)] leading-[0.95] font-medium tracking-[-0.045em] text-ink transition-colors group-hover:text-volt group-focus-visible:text-volt group-active:text-volt"
						>
							Github
						</span>
						<span class="text-xs leading-5 text-ink-muted">Read the source on Github</span>
					</span>
					<span
						class="flex size-8 shrink-0 items-center justify-center rounded-lg border border-hairline bg-recessed text-ink-muted shadow-field transition-colors group-hover:border-strong group-hover:text-volt group-active:border-strong group-active:text-volt"
					>
						<Icon name="solar:arrow-right-up-bold" size="sm" />
					</span>
				</a>
			</div>
		</nav>

		<div class="h-[max(1rem,env(safe-area-inset-bottom))] shrink-0"></div>
	</div>
{/if}

<style>
	.menu-shell {
		transform: translateY(-100%);
		will-change: transform;
	}

	.menu-item {
		opacity: 0;
		transform: translateY(20px);
	}

	@media (prefers-reduced-motion: reduce) {
		.menu-shell,
		.menu-item {
			transform: none;
			opacity: 1;
			will-change: auto;
		}
	}
</style>
