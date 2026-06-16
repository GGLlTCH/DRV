<script lang="ts">
	import { Search, Download, History, TrendingUp, Plus, X, BookOpen } from 'lucide-svelte';
	import { fade, fly } from 'svelte/transition';
	import { page } from '$app/state';
	import { goto, invalidateAll } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { enhance } from '$app/forms';
	import { toast } from 'svelte-sonner';

	let { data } = $props();

	let searchTerm = $state('');
	let isAddSubjectModalOpen = $state(false);

	const userRole = $derived(page.data.user?.role);
	const isAdmin = $derived(userRole === 'admin');

	const subjects = $derived(data.selectedSubject ? [data.selectedSubject] : data.availableSubjects);
	const filteredStudents = $derived(
		data.students.filter((s: { id: string; name: string }) =>
			s.name.toLowerCase().includes(searchTerm.toLowerCase())
		)
	);

	const getGradeColor = (grade: number) => {
		if (grade >= 4.5) return 'bg-emerald-50 text-emerald-700 border-emerald-200';
		if (grade >= 3.5) return 'bg-blue-50 text-blue-700 border-blue-200';
		if (grade >= 2.5) return 'bg-amber-50 text-amber-700 border-amber-200';
		return 'bg-rose-50 text-rose-700 border-rose-200';
	};

	const getNumericGradeColor = (grade: number) => {
		switch (grade) {
			case 5:
				return 'bg-emerald-500 text-white border-emerald-600';
			case 4:
				return 'bg-blue-500 text-white border-blue-600';
			case 3:
				return 'bg-amber-500 text-white border-amber-600';
			case 2:
				return 'bg-rose-500 text-white border-rose-600';
			default:
				return 'bg-slate-100 text-slate-400 border-slate-200';
		}
	};

	function handleGroupChange(event: Event) {
		const group = (event.target as HTMLSelectElement).value;
		const url = new URL(page.url);
		url.searchParams.set('group', group);
		goto(resolve(url.pathname + url.search), { replaceState: true });
	}

	function handleSemesterChange(event: Event) {
		const sem = (event.target as HTMLSelectElement).value;
		const url = new URL(page.url);
		if (sem === '0') {
			url.searchParams.delete('semester');
		} else {
			url.searchParams.set('semester', sem);
		}
		goto(resolve(url.pathname + url.search), { replaceState: true });
	}

	function handleSubjectChange(event: Event) {
		const subj = (event.target as HTMLSelectElement).value;
		const url = new URL(page.url);
		if (!subj) {
			url.searchParams.delete('subject');
		} else {
			url.searchParams.set('subject', subj);
		}
		goto(resolve(url.pathname + url.search), { replaceState: true });
	}

	let editingCell = $state<{ studentId: string; subject: string } | null>(null);

	function startEditing(studentId: string, subject: string) {
		if (!isAdmin) return;
		editingCell = { studentId, subject };
	}
</script>

<div
	class="mx-auto flex h-[calc(100vh-4rem)] max-w-7xl flex-col space-y-6 p-6 print:block print:h-auto print:p-0"
>
	<div
		class="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center print:hidden"
	>
		<div>
			<h1 class="text-2xl font-black tracking-tight text-slate-900 uppercase">Успеваемость</h1>
			<p class="mt-1 text-sm font-medium text-slate-500 italic">
				{isAdmin
					? 'Электронные ведомости и управление оценками'
					: 'Ваши текущие оценки и средний балл'}
			</p>
		</div>
		<div class="flex gap-2">
			<button
				onclick={() => window.print()}
				class="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-black tracking-widest text-slate-600 uppercase shadow-sm transition-all hover:bg-slate-50 active:scale-95"
			>
				<Download class="h-4 w-4" />
				Экспорт PDF
			</button>
			{#if isAdmin}
				<button
					onclick={() => (isAddSubjectModalOpen = true)}
					class="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-black tracking-widest text-white uppercase shadow-lg shadow-blue-100 transition-all hover:bg-blue-700 active:scale-95"
				>
					<Plus class="h-4 w-4" />
					Добавить предмет
				</button>
			{/if}
		</div>
	</div>

	<div
		class="flex flex-1 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl print:overflow-visible print:rounded-none print:border-none print:shadow-none"
	>
		<!-- Printable Document Header -->
		<div class="mb-6 hidden border-b-2 border-slate-900 pb-6 font-serif text-slate-900 print:block">
			<div class="mb-6 text-center leading-snug">
				<div class="text-sm font-bold">
					{data.settings?.print_header_line1 || 'Негосударственное аккредитованное некоммерческое'}
				</div>
				<div class="text-sm font-bold">
					{data.settings?.print_header_line2 ||
						'частное образовательное учреждение высшего образования'}
				</div>
				<div class="text-sm font-bold">
					{data.settings?.print_header_line3 ||
						'«Академия маркетинга и социально-информационных технологий – ИМСИТ'}
				</div>
				<div class="text-sm font-bold">{data.settings?.print_header_line4 || '(г. Краснодар)'}</div>
				<div class="text-sm font-bold">{data.settings?.print_header_line5 || 'г. Краснодар'}</div>
			</div>
			<h1 class="my-6 text-center font-sans text-2xl font-black tracking-tight uppercase">
				Экзаменационная ведомость успеваемости
			</h1>
			<div
				class="grid grid-cols-2 gap-4 border-t border-slate-200 pt-4 font-sans text-xs font-bold"
			>
				<div>
					<span class="block text-[10px] tracking-widest text-slate-500 uppercase"
						>Учебная группа:</span
					>
					{data.selectedGroup || 'Не указана'}
				</div>
				<div>
					<span class="block text-[10px] tracking-widest text-slate-500 uppercase"
						>Академический семестр:</span
					>
					{data.selectedSemester ? `${data.selectedSemester} семестр` : 'Все семестры'}
				</div>
				<div class="col-span-2">
					<span class="block text-[10px] tracking-widest text-slate-500 uppercase"
						>Учебная дисциплина:</span
					>
					{data.selectedSubject || 'Сводная матрица (все дисциплины)'}
				</div>
			</div>
		</div>

		<div
			class="flex flex-wrap items-center gap-4 border-b border-slate-100 bg-slate-50/50 p-4 print:hidden"
		>
			{#if isAdmin}
				<div
					class="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-1.5 shadow-sm"
				>
					<span class="text-[10px] font-black tracking-widest text-slate-400 uppercase"
						>Группа:</span
					>
					<select
						value={data.selectedGroup}
						onchange={handleGroupChange}
						class="cursor-pointer bg-transparent text-sm font-bold text-slate-900 outline-none"
					>
						{#each data.groups as group (group.id)}
							<option value={group.name}>{group.name}</option>
						{/each}
					</select>
				</div>
			{:else}
				<div
					class="rounded-xl bg-blue-600 px-4 py-1.5 text-[10px] font-black tracking-widest text-white uppercase shadow-md"
				>
					Группа: {data.selectedGroup}
				</div>
			{/if}

			<div
				class="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-1.5 shadow-sm"
			>
				<span class="text-[10px] font-black tracking-widest text-slate-400 uppercase">Период:</span>
				<select
					value={data.selectedSemester.toString()}
					onchange={handleSemesterChange}
					class="cursor-pointer bg-transparent text-sm font-bold text-slate-900 outline-none"
				>
					<option value="0">Все семестры</option>
					{#each [1, 2, 3, 4, 5, 6, 7, 8] as sem (sem)}
						<option value={sem.toString()}>{sem} семестр</option>
					{/each}
				</select>
			</div>

			<div
				class="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-1.5 shadow-sm"
			>
				<BookOpen class="h-3.5 w-3.5 text-slate-400" />
				<select
					value={data.selectedSubject}
					onchange={handleSubjectChange}
					class="max-w-[180px] cursor-pointer truncate bg-transparent text-sm font-bold text-slate-900 outline-none"
				>
					<option value="">Все предметы</option>
					{#each data.availableSubjects as subj (subj)}
						<option value={subj}>{subj}</option>
					{/each}
				</select>
			</div>

			{#if isAdmin}
				<div class="group relative ml-auto max-w-md min-w-[200px] flex-1">
					<Search
						class="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-blue-500"
					/>
					<input
						type="text"
						placeholder="Поиск по ФИО студента..."
						bind:value={searchTerm}
						class="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-4 pl-10 text-sm font-medium shadow-sm transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
					/>
				</div>
			{/if}
		</div>

		<div
			class="custom-scrollbar flex-1 overflow-auto print:h-auto print:max-h-none print:overflow-visible"
		>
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
						{#each subjects as subject (subject)}
							<th
								class="min-w-[140px] border-b border-slate-100 px-4 py-4 text-center text-[10px] font-black tracking-widest text-slate-400 uppercase"
							>
								<div
									class="truncate rounded bg-slate-200/50 px-2 py-1 text-slate-600"
									title={subject as string}
								>
									{subject}
								</div>
							</th>
						{/each}
						<th
							class="sticky right-0 border-b border-slate-100 bg-slate-50 px-6 py-4 text-center text-[10px] font-black tracking-widest text-slate-400 uppercase shadow-[-4px_0_8px_rgba(0,0,0,0.02)]"
						>
							<div class="flex items-center justify-center gap-2">
								<TrendingUp class="h-3 w-3" /> GPA
							</div>
						</th>
					</tr>
				</thead>
				<tbody class="divide-y divide-slate-50 bg-white">
					{#each filteredStudents as student, index (student.id)}
						{@const studentGrades = data.grades.filter(
							(g) => g.studentId === student.id && g.grade > 0
						)}
						{@const liveGpa =
							studentGrades.length > 0
								? studentGrades.reduce((sum: number, g: { grade: number }) => sum + g.grade, 0) /
									studentGrades.length
								: 0}
						<tr in:fade={{ delay: index * 30 }} class="group transition-colors hover:bg-blue-50/30">
							<td class="px-6 py-4 text-center text-xs font-bold whitespace-nowrap text-slate-400"
								>{index + 1}</td
							>
							<td class="px-6 py-4 whitespace-nowrap">
								<div class="flex items-center gap-3">
									<div
										class="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-[10px] font-black text-slate-500 transition-colors group-hover:bg-blue-100 group-hover:text-blue-600"
									>
										{student.name
											.split(' ')
											.map((n: string) => n[0])
											.join('')}
									</div>
									<div class="font-bold tracking-tight text-slate-900">{student.name}</div>
								</div>
							</td>
							{#each subjects as subject (subject)}
								{@const gradeRecord = data.grades.find(
									(g) => g.studentId === student.id && g.subject === subject
								)}
								{@const grade = gradeRecord ? gradeRecord.grade : null}
								<td class="px-4 py-4 text-center whitespace-nowrap">
									{#if isAdmin && editingCell?.studentId === student.id && editingCell?.subject === subject}
										<form
											method="POST"
											action="?/updateGrade"
											use:enhance={() => {
												return async ({ result }) => {
													if (result.type === 'success') {
														editingCell = null;
														toast.success('Оценка сохранена');
														await invalidateAll();
													}
												};
											}}
											class="flex justify-center"
										>
											<input type="hidden" name="studentId" value={student.id} />
											<input type="hidden" name="subject" value={subject} />
											<select
												name="value"
												onchange={(e) => (e.target as HTMLFormElement).form?.requestSubmit()}
												onblur={() => (editingCell = null)}
												class="h-10 w-12 rounded-lg border-2 border-blue-500 bg-white text-center font-black text-blue-600 shadow-lg outline-none"
											>
												<option value="">-</option>
												{#each [2, 3, 4, 5] as v (v)}
													<option value={v} selected={grade === v}>{v}</option>
												{/each}
											</select>
										</form>
									{:else}
										<button
											onclick={() => startEditing(student.id, subject as string)}
											disabled={!isAdmin}
											class="inline-flex h-10 w-10 items-center justify-center rounded-xl border-2 text-sm font-black shadow-sm transition-all {getNumericGradeColor(
												grade || 0
											)} {isAdmin ? 'hover:scale-110 active:scale-95' : 'cursor-default'}"
										>
											{grade || '-'}
										</button>
									{/if}
								</td>
							{/each}
							<td
								class="sticky right-0 bg-white px-6 py-4 text-center whitespace-nowrap shadow-[-4px_0_8px_rgba(0,0,0,0.02)] transition-colors group-hover:bg-blue-50/30"
							>
								<span
									class="rounded-lg border-2 px-3 py-1.5 text-sm font-black {getGradeColor(
										liveGpa
									)} shadow-sm"
								>
									{liveGpa.toFixed(2)}
								</span>
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
			{#if filteredStudents.length === 0}
				<div class="flex flex-col items-center gap-4 py-20 text-center">
					<div
						class="flex h-20 w-20 items-center justify-center rounded-full bg-slate-50 text-slate-200"
					>
						<Search class="h-10 w-10" />
					</div>
					<p class="text-lg font-bold tracking-tight text-slate-900 uppercase">
						Студенты не найдены
					</p>
				</div>
			{/if}
		</div>

		<div
			class="flex items-center justify-between border-t border-slate-100 bg-slate-50 p-4 print:hidden"
		>
			<div class="flex items-center gap-6">
				<div class="flex items-center gap-2">
					<div class="h-3 w-3 rounded bg-emerald-500"></div>
					<span class="text-[10px] font-black text-slate-400 uppercase">Отлично</span>
				</div>
				<div class="flex items-center gap-2">
					<div class="h-3 w-3 rounded bg-blue-500"></div>
					<span class="text-[10px] font-black text-slate-400 uppercase">Хорошо</span>
				</div>
				<div class="flex items-center gap-2">
					<div class="h-3 w-3 rounded bg-amber-500"></div>
					<span class="text-[10px] font-black text-slate-400 uppercase">Удовл.</span>
				</div>
				<div class="flex items-center gap-2">
					<div class="h-3 w-3 rounded bg-rose-500"></div>
					<span class="text-[10px] font-black text-slate-400 uppercase">Неуд.</span>
				</div>
			</div>
			{#if isAdmin}
				<div class="flex items-center gap-3">
					<History class="h-4 w-4 text-slate-300" />
					<span class="text-[10px] font-black tracking-widest text-slate-400 uppercase italic"
						>Последнее изменение: сегодня в 14:20</span
					>
				</div>
			{/if}
		</div>

		<!-- Printable Signature Block -->
		<div
			class="mt-12 hidden break-inside-avoid border-t border-slate-400 pt-8 text-xs font-bold text-slate-900 print:block"
		>
			<div class="flex items-end justify-between">
				<div>
					<p class="mb-4">Декан факультета ___________________ / ___________________ /</p>
					<p>Секретарь деканата ___________________ / ___________________ /</p>
				</div>
				<div class="text-right">
					<p class="mb-1">Дата распечатки: {new Date().toLocaleDateString('ru-RU')}</p>
					<p class="font-normal text-slate-400 italic">М.П.</p>
				</div>
			</div>
		</div>
	</div>
</div>

{#if isAddSubjectModalOpen}
	<div
		transition:fade={{ duration: 200 }}
		class="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-[2px]"
	>
		<div
			transition:fly={{ y: 20, duration: 300 }}
			class="w-full max-w-md overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-2xl"
		>
			<div
				class="flex items-center justify-between border-b border-gray-100 bg-gray-50/50 px-6 py-4"
			>
				<h2 class="text-lg font-bold text-gray-900">Добавить новый предмет</h2>
				<button
					onclick={() => (isAddSubjectModalOpen = false)}
					class="rounded-full p-1 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
				>
					<X class="h-5 w-5" />
				</button>
			</div>

			<form
				method="POST"
				action="?/addSubject"
				use:enhance={() => {
					return async ({ result }) => {
						if (result.type === 'success') {
							isAddSubjectModalOpen = false;
							toast.success('Предмет добавлен для всей группы');
							await invalidateAll();
						}
					};
				}}
				class="space-y-5 p-6"
			>
				<input type="hidden" name="group" value={data.selectedGroup} />

				<div class="flex items-center gap-3 rounded-xl border border-blue-100 bg-blue-50 p-3">
					<div class="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600 text-white">
						<BookOpen class="h-6 w-6" />
					</div>
					<div>
						<p class="text-[10px] font-black tracking-widest text-blue-600 uppercase">Группа</p>
						<p class="text-sm font-bold text-slate-900">{data.selectedGroup}</p>
					</div>
				</div>

				<div class="space-y-1.5">
					<label for="subject" class="ml-1 block text-sm font-bold text-slate-700"
						>Название предмета</label
					>
					<input
						id="subject"
						required
						name="subject"
						type="text"
						class="w-full rounded-xl border border-slate-200 bg-gray-50 px-4 py-2.5 transition-all outline-none focus:border-transparent focus:ring-2 focus:ring-blue-500"
						placeholder="Напр: Теория вероятностей"
					/>
				</div>

				<div class="space-y-1.5">
					<label for="semester" class="ml-1 block text-sm font-bold text-slate-700">Семестр</label>
					<select
						id="semester"
						name="semester"
						class="w-full rounded-xl border border-slate-200 bg-gray-50 px-4 py-2.5 transition-all outline-none focus:border-transparent focus:ring-2 focus:ring-blue-500"
					>
						{#each [1, 2, 3, 4, 5, 6, 7, 8] as s (s)}
							<option value={s}>{s} семестр</option>
						{/each}
					</select>
				</div>

				<div class="flex justify-end gap-3 border-t border-gray-100 pt-6">
					<button
						type="button"
						onclick={() => (isAddSubjectModalOpen = false)}
						class="rounded-xl bg-gray-100 px-6 py-2.5 text-sm font-bold text-gray-500 transition-colors hover:bg-gray-200"
					>
						Отмена
					</button>
					<button
						type="submit"
						class="rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-blue-200 transition-all hover:bg-blue-700 active:scale-95"
					>
						Создать ведомость
					</button>
				</div>
			</form>
		</div>
	</div>
{/if}
