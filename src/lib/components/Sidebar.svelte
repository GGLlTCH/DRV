<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import {
		LayoutDashboard,
		Users,
		GraduationCap,
		CalendarDays,
		BookOpenCheck,
		FileText,
		UserRound,
		BarChart3,
		Bell,
		Settings,
		LogOut,
		GraduationCap as LogoIcon
	} from 'lucide-svelte';

	let user = $derived(page.data.user);

	const allNavItems = [
		{ path: '/', label: 'Главная', icon: LayoutDashboard, roles: ['admin', 'student'] },
		{ path: '/students', label: 'Студенты', icon: Users, roles: ['admin'] },
		{ path: '/groups', label: 'Группы', icon: GraduationCap, roles: ['admin'] },
		{ path: '/schedule', label: 'Расписание', icon: CalendarDays, roles: ['admin', 'student'] },
		{ path: '/grades', label: 'Успеваемость', icon: BookOpenCheck, roles: ['admin', 'student'] },
		{ path: '/exam-sheets', label: 'Бегунки', icon: FileText, roles: ['admin', 'student'] },
		{ path: '/attendance', label: 'Посещаемость', icon: Users, roles: ['admin', 'student'] },
		{ path: '/teachers', label: 'Преподаватели', icon: UserRound, roles: ['admin'] },
		{ path: '/reports', label: 'Отчёты', icon: BarChart3, roles: ['admin'] },
		{ path: '/notifications', label: 'Уведомления', icon: Bell, roles: ['admin', 'student'] },
		{ path: '/users', label: 'Пользователи', icon: Users, roles: ['admin'] },
		{ path: '/settings', label: 'Настройки', icon: Settings, roles: ['admin'] }
	];

	let navItems = $derived(allNavItems.filter((item) => item.roles.includes(user?.role || 'guest')));
</script>

<aside
	class="sticky top-0 left-0 z-20 flex h-screen w-64 flex-col bg-slate-900 text-white shadow-xl print:hidden"
>
	<div class="flex items-center gap-3 border-b border-slate-800 p-6">
		<div class="rounded-lg bg-white/10 p-2">
			<LogoIcon class="h-6 w-6 text-blue-200" />
		</div>
		<div>
			<h1 class="text-lg leading-tight font-bold">Деканат</h1>
			<p class="text-xs text-slate-300">Информационная система</p>
		</div>
	</div>

	<div class="custom-scrollbar flex-1 overflow-y-auto px-3 py-6">
		<nav class="space-y-1">
			{#each navItems as item (item.path)}
				{@const isActive = page.url.pathname === item.path}
				<a
					href={resolve(item.path)}
					class="group flex items-center gap-3 rounded-lg px-3 py-2.5 transition-all duration-200
            {isActive
						? 'bg-blue-600 font-medium text-white shadow-sm'
						: 'text-slate-300 hover:bg-slate-800/50 hover:text-white'}"
				>
					<item.icon
						class="h-5 w-5 transition-colors {isActive
							? 'text-white'
							: 'group-hover:text-blue-300'}"
					/>
					<span>{item.label}</span>
				</a>
			{/each}
		</nav>
	</div>

	<div class="space-y-3 border-t border-slate-800 p-4">
		<div class="flex items-center gap-3 rounded-lg bg-slate-800/50 px-3 py-2">
			<div
				class="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-sm font-bold shadow-sm"
			>
				{user?.name
					?.split(' ')
					.map((n: string) => n[0])
					.join('') || '??'}
			</div>
			<div class="min-w-0 flex-1">
				<p class="truncate text-sm font-medium">{user?.name || 'Гость'}</p>
				<p class="truncate text-xs text-slate-400">@{user?.username || 'guest'}</p>
				{#if user?.role}
					<span
						class="inline-block rounded px-1.5 py-0.5 text-[8px] font-bold tracking-widest uppercase {user.role ===
						'admin'
							? 'bg-amber-500/20 text-amber-500'
							: 'bg-emerald-500/20 text-emerald-500'} mt-1"
					>
						{user.role === 'admin' ? 'Админ' : 'Студент'}
					</span>
				{/if}
			</div>
		</div>

		<button
			type="button"
			onclick={async () => {
				console.log('Logout clicked');
				console.log('Logout response received');
				window.location.replace('/login');
			}}
			class="flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-red-400 transition-colors hover:bg-red-500/10 hover:text-red-300"
		>
			<LogOut class="h-4 w-4" />
			Выйти
		</button>
	</div>
</aside>
