<script lang="ts">
	import favicon from '$lib/assets/favicon.svg';

	let { children } = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<div class="app">
	<nav>
		<a href="/">Home</a> 
		<a href="/products">Products</a>
		<a href="/images">Images</a>
	</nav>
	<main>
		{@render children?.()}
	</main>
</div>