<script lang="ts">
	import Icon from '@iconify/svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	type Props = Omit<HTMLAttributes<HTMLSpanElement>, 'children'> & {
		name: `solar:${string}`;
		size?: 'sm' | 'md';
	};

	let { name, size = 'md', class: className = '', ...rest }: Props = $props();
</script>

<span
	class={[
		'inline-flex shrink-0 items-center justify-center',
		size === 'sm' ? 'size-3.5' : 'size-4',
		className
	]}
	aria-hidden="true"
	{...rest}
>
	<Icon icon={name} width="100%" height="100%" class="size-full" />
</span>
