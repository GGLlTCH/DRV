<script lang="ts">
	import { page } from '$app/state';
	import { Search, Bell, Menu, ChevronRight } from 'lucide-svelte';

	const routeNames: Record<string, string> = {
		'/': 'Главная',
		'/students': 'Студенты',
		'/groups': 'Группы',
		'/schedule': 'Расписание',
		'/grades': 'Успеваемость',
		'/applications': 'Заявления',
		'/teachers': 'Преподаватели',
		'/reports': 'Отчёты',
		'/notifications': 'Уведомления',
		'/settings': 'Настройки',
		'/users': 'Пользователи'
	};

	let { unreadCount = 0 } = $props();

	let currentPathName = $derived(routeNames[page.url.pathname] || 'Страница');
	let universityName = $derived(page.data.settings?.university_name || 'Деканат');
</script>

<header
	class="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-gray-200 bg-white px-6 print:hidden"
>
	<div class="flex items-center gap-4">
		<button class="rounded-md p-2 text-gray-500 hover:bg-gray-100 lg:hidden">
			<Menu class="h-5 w-5" />
		</button>

		<div class="hidden items-center text-sm text-gray-500 sm:flex">
			<span>{universityName}</span>
			<ChevronRight class="mx-1 h-4 w-4" />
			<span class="font-medium text-gray-900">{currentPathName}</span>
		</div>
	</div>

	<div class="flex items-center gap-4">
		<div class="relative hidden md:block">
			<Search class="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-400" />
			<input
				type="text"
				placeholder="Поиск по системе..."
				class="w-64 rounded-lg border border-gray-200 bg-gray-50 py-2 pr-4 pl-9 text-sm transition-all focus:border-transparent focus:ring-2 focus:ring-blue-500 focus:outline-none"
			/>
		</div>

		<button class="relative rounded-full p-2 text-gray-500 transition-colors hover:bg-gray-100">
			<Bell class="h-5 w-5" />
			{#if unreadCount > 0}
				<span class="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white"
				></span>
			{/if}
		</button>
	</div>
</header>
