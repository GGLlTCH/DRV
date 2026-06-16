<script lang="ts">
	import '../app.css';
	import Sidebar from '$lib/components/Sidebar.svelte';
	import Header from '$lib/components/Header.svelte';
	import { page } from '$app/state';
	import { Toaster } from 'svelte-sonner';

	let { children } = $props();
	let isLoginPage = $derived(page.url.pathname === '/login');
</script>

{#if isLoginPage}
	<main class="h-screen w-full overflow-hidden">
		{@render children()}
	</main>
{:else}
	<div class="flex h-screen overflow-hidden bg-gray-50 font-sans">
		<Sidebar />
		<div class="flex min-w-0 flex-1 flex-col overflow-hidden">
			<Header />
			<main class="custom-scrollbar relative flex-1 overflow-y-auto">
				{@render children()}
			</main>
		</div>
	</div>
{/if}

<Toaster position="bottom-right" richColors />

<style>
	:global(.custom-scrollbar::-webkit-scrollbar) {
		width: 6px;
		height: 6px;
	}
	:global(.custom-scrollbar::-webkit-scrollbar-track) {
		background: transparent;
	}
	:global(.custom-scrollbar::-webkit-scrollbar-thumb) {
		background: #cbd5e1;
		border-radius: 3px;
	}
	:global(.custom-scrollbar::-webkit-scrollbar-thumb:hover) {
		background: #94a3b8;
	}
</style>
