<script lang="ts">
	import {
		CheckCircle2,
		XCircle,
		AlertCircle,
		Calendar,
		Users,
		BookOpen,
		Save,
		Search
	} from 'lucide-svelte';
	import { fade } from 'svelte/transition';
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { enhance } from '$app/forms';
	import { toast } from 'svelte-sonner';

	let { data } = $props();

	let searchTerm = $state('');
	const filteredStudents = $derived(
		data.students.filter((s) => s.name.toLowerCase().includes(searchTerm.toLowerCase()))
	);

	function updateParams(key: string, value: string) {
		const url = new URL(page.url);
		url.searchParams.set(key, value);
		goto(resolve(url.pathname + url.search), { replaceState: true });
	}

	const getStatus = (studentId: string) => {
		const record = data.attendance.find((a) => a.studentId === studentId);
		return record ? record.status : 'present';
	};

	const statusIcons: Record<string, typeof CheckCircle2> = {
		present: CheckCircle2,
		absent: XCircle,
		excused: AlertCircle
	};

	const statusLabels: Record<string, string> = {
		present: 'Явился',
		absent: 'Отсутствует',
		excused: 'Уважительная'
	};
</script>

<div class="mx-auto flex h-[calc(100vh-4rem)] max-w-6xl flex-col space-y-6 p-6">
	<div class="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
		<div>
			<h1 class="text-2xl font-black tracking-tight text-slate-900 uppercase">
				Журнал посещаемости
			</h1>
			<p class="mt-1 text-sm font-medium text-slate-500 italic">
				Учет присутствия студентов на занятиях
			</p>
		</div>
		<div class="flex gap-2">
			<button
				class="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-black tracking-widest text-slate-600 uppercase shadow-sm transition-all hover:bg-slate-50 active:scale-95"
			>
				Отчет за месяц
			</button>
		</div>
	</div>

	<div
		class="flex flex-1 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl"
	>
		<div class="flex flex-wrap items-center gap-4 border-b border-slate-100 bg-slate-50/50 p-4">
			<div
				class="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-1.5 shadow-sm"
			>
				<Users class="h-4 w-4 text-slate-400" />
				<select
					value={data.selectedGroup}
					onchange={(e) => updateParams('group', e.currentTarget.value)}
					class="cursor-pointer bg-transparent text-sm font-bold text-slate-900 outline-none"
				>
					{#each data.groups as group (group.id)}
						<option value={group.name}>{group.name}</option>
					{/each}
				</select>
			</div>

			<div
				class="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-1.5 shadow-sm"
			>
				<BookOpen class="h-4 w-4 text-slate-400" />
				<select
					value={data.selectedSubject}
					onchange={(e) => updateParams('subject', e.currentTarget.value)}
					class="cursor-pointer bg-transparent text-sm font-bold text-slate-900 outline-none"
				>
					<option>Математика</option>
					<option>Физика</option>
					<option>Информатика</option>
					<option>История</option>
					<option>Иностранный язык</option>
				</select>
			</div>

			<div
				class="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-1.5 shadow-sm"
			>
				<Calendar class="h-4 w-4 text-slate-400" />
				<input
					type="date"
					value={data.selectedDate}
					onchange={(e) => updateParams('date', e.currentTarget.value)}
					class="cursor-pointer bg-transparent text-sm font-bold text-slate-900 outline-none"
				/>
			</div>

			<div class="group relative ml-auto max-w-sm min-w-[200px] flex-1">
				<Search
					class="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-blue-500"
				/>
				<input
					type="text"
					placeholder="Поиск студента..."
					bind:value={searchTerm}
					class="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-4 pl-10 text-sm font-medium shadow-sm transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
				/>
			</div>
		</div>

		<form
			method="POST"
			action="?/save"
			use:enhance={() => {
				return ({ result }) => {
					if (result.type === 'success') toast.success('Журнал успешно сохранен');
				};
			}}
			class="flex flex-1 flex-col overflow-hidden"
		>
			<input type="hidden" name="date" value={data.selectedDate} />
			<input type="hidden" name="group" value={data.selectedGroup} />
			<input type="hidden" name="subject" value={data.selectedSubject} />

			<div class="custom-scrollbar flex-1 overflow-auto">
				<table class="w-full border-collapse text-left">
					<thead class="sticky top-0 z-10 bg-slate-50">
						<tr>
							<th
								class="w-12 border-b border-slate-100 px-6 py-4 text-center text-[10px] font-black tracking-widest text-slate-400 uppercase"
								>№</th
							>
							<th
								class="min-w-[280px] border-b border-slate-100 px-6 py-4 text-[10px] font-black tracking-widest text-slate-400 uppercase"
								>Студент</th
							>
							<th
								class="border-b border-slate-100 px-6 py-4 text-center text-[10px] font-black tracking-widest text-slate-400 uppercase"
								>Статус присутствия</th
							>
						</tr>
					</thead>
					<tbody class="divide-y divide-slate-50 bg-white">
						{#each filteredStudents as student, index (student.id)}
							{@const currentStatus = getStatus(student.id)}
							<tr
								in:fade={{ delay: index * 20 }}
								class="group transition-colors hover:bg-slate-50/50"
							>
								<td class="px-6 py-4 text-center text-xs font-bold whitespace-nowrap text-slate-400"
									>{index + 1}</td
								>
								<td class="px-6 py-4 whitespace-nowrap">
									<div class="flex items-center gap-3">
										<div
											class="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-xs font-black text-slate-500 transition-colors group-hover:bg-blue-100 group-hover:text-blue-600"
										>
											{student.name
												.split(' ')
												.map((n: string) => n[0])
												.join('')}
										</div>
										<div>
											<div class="font-bold tracking-tight text-slate-900">{student.name}</div>
											<div class="text-[10px] font-black tracking-widest text-slate-400 uppercase">
												{student.id.substring(0, 8)}
											</div>
										</div>
									</div>
								</td>
								<td class="px-6 py-4 whitespace-nowrap">
									<div class="flex justify-center gap-3">
										{#each ['present', 'absent', 'excused'] as status (status)}
											{@const Icon = statusIcons[status]}
											<label class="group/label relative cursor-pointer">
												<input
													type="radio"
													name="status_{student.id}"
													value={status}
													checked={currentStatus === status}
													disabled={!data.isAdmin}
													class="peer sr-only"
												/>
												<div
													class="flex items-center gap-2 rounded-xl border-2 px-3 py-2 transition-all peer-checked:shadow-md active:scale-95
                          {status === 'present'
														? 'border-slate-100 text-slate-400 peer-checked:border-emerald-600 peer-checked:bg-emerald-600 peer-checked:text-white'
														: status === 'absent'
															? 'border-slate-100 text-slate-400 peer-checked:border-rose-600 peer-checked:bg-rose-600 peer-checked:text-white'
															: 'border-slate-100 text-slate-400 peer-checked:border-amber-500 peer-checked:bg-amber-500 peer-checked:text-white'}"
												>
													<Icon class="h-4 w-4" />
													<span class="text-[10px] font-black tracking-widest uppercase"
														>{statusLabels[status]}</span
													>
												</div>
											</label>
										{/each}
									</div>
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>

			{#if data.isAdmin}
				<div class="flex justify-end border-t border-slate-100 bg-white p-4">
					<button
						type="submit"
						class="flex items-center gap-2 rounded-xl bg-blue-600 px-8 py-3 text-xs font-black tracking-widest text-white uppercase shadow-lg shadow-blue-200 transition-all hover:bg-blue-700 active:scale-95"
					>
						<Save class="h-4 w-4" />
						Сохранить журнал
					</button>
				</div>
			{/if}
		</form>
	</div>
</div>
