<script lang="ts">
	import { Download, Calendar } from 'lucide-svelte';
	import { fly } from 'svelte/transition';

	let { data } = $props();

	const { gradeDistribution, studentStatusData, attendanceDynamics } = $derived(data);

	// Pie chart calculation
	const totalStatus = $derived(
		studentStatusData.reduce((acc: number, curr: { value: number }) => acc + curr.value, 0)
	);

	const pieSlices = $derived.by(() => {
		let cumulativeAngle = 0;
		return studentStatusData.map((s) => {
			const angle = totalStatus > 0 ? (s.value / totalStatus) * 360 : 0;
			const slice = {
				...s,
				startAngle: cumulativeAngle,
				endAngle: cumulativeAngle + angle
			};
			cumulativeAngle += angle;
			return slice;
		});
	});

	function getCoordinatesForAngle(angle: number) {
		const x = Math.cos(((angle - 90) * Math.PI) / 180);
		const y = Math.sin(((angle - 90) * Math.PI) / 180);
		return [x, y];
	}

	// Bar chart calculation
	const barMax = $derived(Math.max(...gradeDistribution.map((d) => d.value), 1));

	// Line chart calculation
	const lineChartWidth = 600;
	const lineChartHeight = 200;
	const linePadding = 30;

	const linePoints = $derived(
		attendanceDynamics.map((d: { value: number }, i: number) => ({
			x:
				attendanceDynamics.length > 1
					? (i / (attendanceDynamics.length - 1)) * (lineChartWidth - linePadding * 2) + linePadding
					: linePadding,
			y: lineChartHeight - ((d.value - 60) / 40) * (lineChartHeight - linePadding * 2) - linePadding
		}))
	);

	const linePath = $derived(`M ${linePoints.map((p) => `${p.x},${p.y}`).join(' L ')}`);
</script>

<div class="mx-auto max-w-7xl space-y-6 p-6">
	<div class="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
		<div>
			<h1 class="text-2xl font-bold text-gray-900">Аналитика и отчёты</h1>
			<p class="mt-1 text-sm text-gray-500">Статистические данные по факультету</p>
		</div>
		<div class="flex gap-3">
			<button
				class="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm transition-colors hover:bg-gray-50"
			>
				<Calendar class="h-4 w-4" />
				Осенний семестр 23/24
			</button>
			<button
				class="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-blue-700"
			>
				<Download class="h-4 w-4" />
				Скачать PDF
			</button>
		</div>
	</div>

	<div class="grid grid-cols-1 gap-6 lg:grid-cols-2">
		<div
			in:fly={{ y: 20, delay: 100 }}
			class="rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
		>
			<h3 class="mb-6 text-lg font-semibold text-gray-900">Распределение оценок</h3>
			<div class="flex h-80 items-end gap-4 border-b border-l border-gray-100 px-4 pb-8">
				{#each gradeDistribution as d (d.name)}
					<div class="flex flex-1 flex-col items-center gap-2">
						<div
							class="w-full rounded-t-md bg-blue-500 transition-all hover:bg-blue-600"
							style="height: {(d.value / barMax) * 200}px"
						></div>
						<span class="text-center text-[10px] font-medium text-gray-500">{d.name}</span>
					</div>
				{/each}
			</div>
		</div>

		<div
			in:fly={{ y: 20, delay: 200 }}
			class="rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
		>
			<h3 class="mb-6 text-lg font-semibold text-gray-900">Статус студентов</h3>
			<div class="flex h-80 items-center justify-center gap-8">
				<svg viewBox="-1 -1 2 2" class="h-48 w-48 -rotate-90">
					{#each pieSlices as slice (slice.name)}
						{@const [startX, startY] = getCoordinatesForAngle(slice.startAngle)}
						{@const [endX, endY] = getCoordinatesForAngle(slice.endAngle)}
						{@const largeArcFlag = slice.endAngle - slice.startAngle > 180 ? 1 : 0}
						<path
							d="M 0 0 L {startX} {startY} A 1 1 0 {largeArcFlag} 1 {endX} {endY} Z"
							fill={slice.color}
							class="transition-opacity hover:opacity-80"
						/>
					{/each}
					<circle cx="0" cy="0" r="0.6" fill="white" />
				</svg>
				<div class="space-y-2">
					{#each studentStatusData as s (s.name)}
						<div class="flex items-center gap-2">
							<div class="h-3 w-3 rounded-full" style="background-color: {s.color}"></div>
							<span class="text-sm text-gray-600"
								>{s.name}: <span class="font-bold text-gray-900">{s.value}</span></span
							>
						</div>
					{/each}
				</div>
			</div>
		</div>

		<div
			in:fly={{ y: 20, delay: 300 }}
			class="rounded-xl border border-gray-200 bg-white p-6 shadow-sm lg:col-span-2"
		>
			<h3 class="mb-6 text-lg font-semibold text-gray-900">Динамика посещаемости</h3>
			<div class="h-64 w-full">
				<svg
					viewBox="0 0 {lineChartWidth} {lineChartHeight}"
					class="h-full w-full overflow-visible"
				>
					{#each [60, 70, 80, 90, 100] as level (level)}
						{@const y =
							lineChartHeight -
							((level - 60) / 40) * (lineChartHeight - linePadding * 2) -
							linePadding}
						<line
							x1={linePadding}
							y1={y}
							x2={lineChartWidth - linePadding}
							y2={y}
							stroke="#f1f5f9"
						/>
						<text
							x={linePadding - 5}
							y={y + 4}
							text-anchor="end"
							class="fill-gray-400 text-[10px] font-medium">{level}%</text
						>
					{/each}

					<path d={linePath} fill="none" stroke="#10b981" stroke-width="3" stroke-linecap="round" />

					{#each linePoints as p, i (i)}
						<circle cx={p.x} cy={p.y} r="4" fill="#10b981" stroke="white" stroke-width="2" />
						<text
							x={p.x}
							y={lineChartHeight - 5}
							text-anchor="middle"
							class="fill-gray-400 text-[10px] font-medium">{attendanceDynamics[i].name}</text
						>
					{/each}
				</svg>
			</div>
		</div>
	</div>
</div>
