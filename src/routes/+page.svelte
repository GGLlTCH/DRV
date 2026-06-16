<script lang="ts">
	import { resolve } from '$app/paths';
	import {
		Users,
		GraduationCap,
		UserRound,
		FileText,
		TrendingUp,
		CalendarDays,
		BarChart3,
		BookOpen,
		CheckCircle2,
		ArrowRight,
		MapPin,
		Bell
	} from 'lucide-svelte';
	import { fade, fly } from 'svelte/transition';

	let { data } = $props();

	const adminStatCards = $derived([
		{
			title: 'Всего студентов',
			value: data.stats.studentCount,
			icon: Users,
			trend: `+${data.stats.newStudents}`,
			colorClass: 'bg-blue-50 text-blue-600'
		},
		{
			title: 'Учебных групп',
			value: data.stats.groupCount,
			icon: GraduationCap,
			trend: `+${data.stats.newGroups}`,
			colorClass: 'bg-indigo-50 text-indigo-600'
		},
		{
			title: 'Преподавателей',
			value: data.stats.teacherCount,
			icon: UserRound,
			trend: '+0',
			colorClass: 'bg-purple-50 text-purple-600'
		}
	]);

	const studentStatCards = $derived([
		{
			title: 'Средний балл (GPA)',
			value: data.stats.gpa?.toFixed(2) || '0.00',
			icon: BookOpen,
			trend: data.stats.gpaTrend || 'Норма',
			colorClass: 'bg-emerald-50 text-emerald-600'
		},
		{
			title: 'Посещаемость',
			value: `${data.stats.attendanceRate}%`,
			icon: CheckCircle2,
			trend: data.stats.attendanceTrend || 'Норма',
			colorClass: 'bg-blue-50 text-blue-600'
		},
		{
			title: 'Кредиты ECTS',
			value: data.stats.credits,
			icon: GraduationCap,
			trend: `Семестр ${data.student ? data.student.course * 2 - 1 : 3}`,
			colorClass: 'bg-purple-50 text-purple-600'
		}
	]);

	// Simple Line Chart logic for Admin
	const chartHeight = 280;
	const chartWidth = 600;
	const padding = 40;

	const points = $derived(
		data.attendanceData
			? data.attendanceData.map(
					(
						d: { value: number; dateStr?: string; name?: string; present?: number; total?: number },
						i: number
					) => {
						const len = data.attendanceData.length;
						return {
							x: len > 1 ? (i / (len - 1)) * (chartWidth - padding * 2) + padding : chartWidth / 2,
							y: chartHeight - (d.value / 100) * (chartHeight - padding * 2) - padding
						};
					}
				)
			: []
	);

	const pathD = $derived(
		points.length > 0 ? `M ${points.map((p) => `${p.x},${p.y}`).join(' L ')}` : ''
	);

	let activeIndex = $state<number | null>(null);
	const activePoint = $derived(
		activeIndex !== null
			? data.attendanceData?.[activeIndex]
			: data.attendanceData?.[(data.attendanceData?.length || 1) - 1]
	);

	const activeSemester = $derived(() => {
		const month = new Date().getMonth();
		const year = new Date().getFullYear();
		const isSpring = month >= 1 && month <= 7;
		return `${isSpring ? 'Весенний' : 'Осенний'} семестр ${isSpring ? year - 1 : year}/${isSpring ? year : year + 1}`;
	});
</script>

<div class="mx-auto max-w-7xl space-y-8 p-6">
	<!-- Header Section -->
	<div class="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
		<div in:fade>
			<h1 class="text-3xl leading-none font-black tracking-tight text-slate-900 uppercase">
				{data.isAdmin ? 'Панель управления' : `Привет, ${data.student.name.split(' ')[1]}!`}
			</h1>
			<p class="mt-2 font-medium text-slate-500 italic">
				{data.isAdmin
					? 'Сводка данных по факультету на сегодня'
					: 'Ваш академический прогресс и ближайшие события'}
			</p>
		</div>
		<div class="flex gap-3">
			<div
				class="rounded-xl border border-slate-100 bg-white px-4 py-2.5 text-xs font-black tracking-widest text-slate-400 uppercase shadow-sm"
			>
				{activeSemester()}
			</div>
			{#if !data.isAdmin}
				<div
					class="rounded-xl border border-blue-100 bg-blue-50 px-4 py-2.5 text-xs font-black tracking-widest text-blue-600 uppercase shadow-sm"
				>
					Группа: {data.student.group}
				</div>
			{/if}
		</div>
	</div>

	<!-- Stats Grid -->
	<div class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
		{#each data.isAdmin ? adminStatCards : studentStatCards as card, i (card.title)}
			<div
				in:fly={{ y: 20, delay: i * 100 }}
				class="group rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
			>
				<div class="flex items-start justify-between">
					<div>
						<p class="mb-1 text-[10px] font-black tracking-widest text-slate-400 uppercase">
							{card.title}
						</p>
						<h3 class="text-3xl font-black tracking-tighter text-slate-900">{card.value}</h3>
					</div>
					<div class="rounded-xl p-3 {card.colorClass} transition-transform group-hover:scale-110">
						<card.icon class="h-6 w-6" />
					</div>
				</div>
				<div class="mt-4 flex items-center text-[10px] font-black tracking-widest uppercase">
					<TrendingUp class="mr-1 h-3.5 w-3.5 text-emerald-500" />
					<span class="text-emerald-500">{card.trend}</span>
					<span class="ml-2 font-medium text-slate-300 lowercase italic">тренд за неделю</span>
				</div>
			</div>
		{/each}
	</div>

	<div class="grid grid-cols-1 gap-8 lg:grid-cols-3">
		<!-- Main Content Area -->
		<div class="space-y-8 lg:col-span-2">
			{#if data.isAdmin}
				<!-- Admin Attendance Chart -->
				<div
					in:fly={{ y: 20, delay: 400 }}
					class="rounded-3xl border border-slate-100 bg-white p-8 shadow-xl"
				>
					<div class="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
						<div>
							<div class="flex items-center gap-2">
								<h3 class="text-xl font-black tracking-tight text-slate-900 uppercase">
									Посещаемость
								</h3>
								{#if activePoint}
									<span
										class="rounded-md bg-slate-100 px-2.5 py-0.5 text-xs font-black text-slate-600"
									>
										{activePoint.dateStr || activePoint.name}
									</span>
								{/if}
							</div>
							<p class="mt-0.5 text-xs font-medium text-slate-400">
								{#if activePoint && activePoint.present !== undefined}
									Присутствовало: <span class="font-bold text-emerald-600"
										>{activePoint.present}</span
									>
									из <span class="font-bold text-slate-600">{activePoint.total}</span> студентов
								{:else}
									Наведите на график для просмотра детальной статистики
								{/if}
							</p>
						</div>
						<div class="flex items-center gap-3">
							{#if activePoint}
								<div class="text-right">
									<span class="text-2xl font-black tracking-tighter text-blue-600"
										>{activePoint.value}%</span
									>
									<span
										class="block text-[10px] font-black tracking-widest text-slate-400 uppercase"
										>Среднее за день</span
									>
								</div>
							{/if}
						</div>
					</div>
					<div
						class="relative h-64 w-full"
						onmouseleave={() => (activeIndex = null)}
						role="application"
					>
						<svg viewBox="0 0 {chartWidth} {chartHeight}" class="h-full w-full overflow-visible">
							{#each [0, 25, 50, 75, 100] as level (level)}
								{@const y = chartHeight - (level / 100) * (chartHeight - padding * 2) - padding}
								<line
									x1={padding}
									y1={y}
									x2={chartWidth - padding}
									y2={y}
									stroke="#f1f5f9"
									stroke-width="1.5"
								/>
								<text
									x={padding - 15}
									y={y + 4}
									text-anchor="end"
									class="fill-slate-300 text-[10px] font-black tracking-tighter">{level}%</text
								>
							{/each}
							{#if (data.attendanceData || []).length === 0}
								<text
									x={chartWidth / 2}
									y={chartHeight / 2}
									text-anchor="middle"
									class="fill-slate-400 text-xs font-bold"
								>
									Нет данных о посещаемости. Заполните журнал в разделе «Посещаемость»
								</text>
							{/if}
							{#if activeIndex !== null && points[activeIndex]}
								<line
									x1={points[activeIndex].x}
									y1={padding}
									x2={points[activeIndex].x}
									y2={chartHeight - padding}
									stroke="#94a3b8"
									stroke-dasharray="4 4"
									stroke-width="1.5"
								/>
							{/if}
							{#each data.attendanceData || [] as d, i (d.name || i)}
								{@const len = (data.attendanceData || []).length}
								{@const x =
									len > 1 ? (i / (len - 1)) * (chartWidth - padding * 2) + padding : chartWidth / 2}
								<text
									{x}
									y={chartHeight - 10}
									text-anchor="middle"
									role="button"
									tabindex="0"
									class="cursor-pointer text-[10px] font-black tracking-widest uppercase transition-colors {activeIndex ===
									i
										? 'fill-blue-600 font-black'
										: 'fill-slate-400'}"
									onmouseenter={() => (activeIndex = i)}
									onfocus={() => (activeIndex = i)}>{d.name}</text
								>
							{/each}
							<path
								d={pathD}
								fill="none"
								stroke="#2563eb"
								stroke-width="4"
								stroke-linecap="round"
								stroke-linejoin="round"
							/>
							<path
								d="{pathD} L {points[points.length - 1]?.x},{chartHeight - padding} L {points[0]
									?.x},{chartHeight - padding} Z"
								fill="url(#dash-gradient)"
								opacity="0.1"
							/>
							{#each points as p, i (i)}
								{@const isActive = activeIndex === i}
								{#if isActive}
									<circle
										cx={p.x}
										cy={p.y}
										r="10"
										fill="#93c5fd"
										opacity="0.6"
										class="transition-all duration-300"
									/>
								{/if}
								<circle
									cx={p.x}
									cy={p.y}
									r={isActive ? '6' : '5'}
									fill={isActive ? '#1e40af' : '#2563eb'}
									stroke="white"
									stroke-width="3"
									role="button"
									tabindex="0"
									class="cursor-pointer transition-all duration-300"
									onmouseenter={() => (activeIndex = i)}
									onfocus={() => (activeIndex = i)}
								/>
								{@const len = points.length}
								{@const colWidth = len > 1 ? (chartWidth - padding * 2) / (len - 1) : 50}
								<!-- Transparent wider overlay column for super responsive hovering -->
								<rect
									x={p.x - colWidth / 2}
									y={padding / 2}
									width={colWidth}
									height={chartHeight - padding}
									fill="transparent"
									role="button"
									tabindex="0"
									class="cursor-pointer"
									onmouseenter={() => (activeIndex = i)}
									onfocus={() => (activeIndex = i)}
								/>
							{/each}
							<defs>
								<linearGradient id="dash-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
									<stop offset="0%" stop-color="#2563eb" />
									<stop offset="100%" stop-color="#2563eb" stop-opacity="0" />
								</linearGradient>
							</defs>
						</svg>
					</div>
				</div>
			{:else}
				<!-- Student Schedule Widget -->
				<div
					in:fly={{ y: 20, delay: 400 }}
					class="rounded-3xl border border-slate-100 bg-white p-8 shadow-xl"
				>
					<div class="mb-8 flex items-center justify-between">
						<h3 class="text-xl font-black tracking-tight text-slate-900 uppercase">
							Ближайшие занятия
						</h3>
						<a
							href={resolve('/schedule')}
							class="flex items-center gap-1 text-xs font-black tracking-widest text-blue-600 uppercase transition-transform hover:translate-x-1"
						>
							Расписание <ArrowRight class="h-3 w-3" />
						</a>
					</div>
					<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
						{#each data.schedule as item, idx (item.id || idx)}
							<div
								class="group rounded-2xl border border-slate-100 bg-slate-50 p-5 transition-colors hover:border-blue-200"
							>
								<div class="mb-4 flex items-start justify-between">
									<div
										class="rounded-lg bg-blue-600 px-2.5 py-1 text-[10px] font-black tracking-widest text-white uppercase"
									>
										{item.time}
									</div>
									<div class="flex items-center gap-1 text-slate-400">
										<MapPin class="h-3.5 w-3.5" />
										<span class="text-xs font-bold">{item.room}</span>
									</div>
								</div>
								<h4 class="mb-2 line-clamp-1 font-black tracking-tight text-slate-900 uppercase">
									{item.subject}
								</h4>
								<div class="flex items-center gap-2">
									<div
										class="flex h-6 w-6 items-center justify-center rounded-full bg-slate-200 text-[10px] font-black text-slate-500"
									>
										{item.teacher[0]}
									</div>
									<span class="text-xs font-bold text-slate-500">{item.teacher}</span>
								</div>
							</div>
						{/each}
					</div>
				</div>
			{/if}

			<!-- Quick Actions / Tools -->
			<div
				in:fly={{ y: 20, delay: 600 }}
				class="rounded-3xl border border-slate-100 bg-white p-8 shadow-xl"
			>
				<h3 class="mb-8 text-xl font-black tracking-tight text-slate-900 uppercase">
					Быстрые инструменты
				</h3>
				<div class="grid grid-cols-2 gap-4 sm:grid-cols-4">
					{#each [{ icon: Users, label: data.isAdmin ? 'Студенты' : 'Одногруппники', path: '/students', color: 'bg-blue-50 text-blue-600' }, { icon: CalendarDays, label: 'Расписание', path: '/schedule', color: 'bg-purple-50 text-purple-600' }, { icon: FileText, label: 'Бегунки', path: '/exam-sheets', color: 'bg-amber-50 text-amber-600' }, { icon: BarChart3, label: data.isAdmin ? 'Отчеты' : 'Успеваемость', path: data.isAdmin ? '/reports' : '/grades', color: 'bg-emerald-50 text-emerald-600' }] as action (action.path)}
						<a
							href={resolve(action.path)}
							class="group flex flex-col items-center justify-center rounded-2xl border border-transparent p-6 transition-all hover:border-slate-100 hover:bg-slate-50"
						>
							<div
								class="h-14 w-14 {action.color} mb-4 flex items-center justify-center rounded-2xl shadow-sm transition-all group-hover:scale-110 group-hover:rotate-6"
							>
								<action.icon class="h-7 w-7" />
							</div>
							<span
								class="text-center text-[10px] font-black tracking-widest text-slate-500 uppercase"
								>{action.label}</span
							>
						</a>
					{/each}
				</div>
			</div>
		</div>

		<!-- Sidebar Content Area -->
		<div class="space-y-8">
			<!-- Recent Activity / Notifications -->
			<div
				in:fly={{ x: 20, delay: 500 }}
				class="h-full rounded-3xl border border-slate-100 bg-white p-8 shadow-xl"
			>
				<div class="mb-8 flex items-center justify-between">
					<h3 class="text-xl font-black tracking-tight text-slate-900 uppercase">Уведомления</h3>
					<a
						href={resolve('/notifications')}
						class="p-2 text-slate-400 transition-colors hover:text-blue-600"
					>
						<Bell class="h-5 w-5" />
					</a>
				</div>
				<div class="space-y-6">
					{#each data.recentNotifs as notif, idx (notif.id || idx)}
						<div
							class="relative pl-6 before:absolute before:top-2 before:left-0 before:h-2 before:w-2 before:rounded-full {notif.type ===
							'warning'
								? 'before:bg-amber-500'
								: 'before:bg-blue-500'}"
						>
							<div class="mb-1 flex items-center justify-between">
								<h4 class="text-xs font-black tracking-tight text-slate-900 uppercase">
									{notif.title}
								</h4>
								<span class="text-[10px] font-black text-slate-400 uppercase italic"
									>{notif.time}</span
								>
							</div>
							<p class="line-clamp-2 text-sm leading-snug text-slate-500">{notif.message}</p>
						</div>
					{/each}
				</div>
			</div>
		</div>
	</div>
</div>
