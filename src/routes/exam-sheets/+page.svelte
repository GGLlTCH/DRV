<script lang="ts">
	import { Plus, Search, User, CheckCircle, XCircle, Clock, X, Printer } from 'lucide-svelte';
	import { fade, fly, scale } from 'svelte/transition';
	import { enhance } from '$app/forms';
	import { invalidateAll } from '$app/navigation';
	import { toast } from 'svelte-sonner';
	import { SvelteDate } from 'svelte/reactivity';

	interface Sheet {
		id: string;
		studentName: string;
		group: string;
		subject: string;
		teacher: string;
		issueDate: string;
		expiryDate: string;
		status: string;
		grade?: number;
		studentId?: string;
	}

	let { data } = $props();

	let isIssueModalOpen = $state(false);
	let isCloseModalOpen = $state(false);
	let selectedSheet = $state<Sheet | null>(null);
	let sheetsToPrint = $state<Sheet[]>([]);
	let selectedSheetIds = $state<string[]>([]);
	let searchTerm = $state('');
	let currentFilter = $state('all');

	const filteredSheets = $derived(
		data.sheets.filter((s) => {
			const matchesSearch =
				s.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
				s.subject.toLowerCase().includes(searchTerm.toLowerCase());
			if (!matchesSearch) return false;
			if (currentFilter === 'active') return s.status === 'issued';
			if (currentFilter === 'closed') return s.status === 'closed';
			return true;
		})
	);

	const statusMap: Record<string, { label: string; class: string; icon: typeof Clock }> = {
		issued: { label: 'Выдан', class: 'bg-blue-50 text-blue-600 border-blue-100', icon: Clock },
		closed: {
			label: 'Закрыт',
			class: 'bg-emerald-50 text-emerald-600 border-emerald-100',
			icon: CheckCircle
		},
		expired: {
			label: 'Просрочен',
			class: 'bg-rose-50 text-rose-600 border-rose-100',
			icon: XCircle
		}
	};

	function openCloseModal(sheet: Sheet) {
		selectedSheet = sheet;
		isCloseModalOpen = true;
	}

	function getRemainingInfo(expiryDate: string) {
		if (!expiryDate) return { text: '', class: 'text-slate-500' };
		const today = new SvelteDate();
		today.setHours(0, 0, 0, 0);
		const exp = new SvelteDate(expiryDate);
		exp.setHours(0, 0, 0, 0);

		const diff = exp.getTime() - today.getTime();
		const days = Math.round(diff / (1000 * 60 * 60 * 24));

		if (days < 0) return { text: 'Срок истек', class: 'text-rose-500' };
		if (days === 0) return { text: 'Последний день', class: 'text-rose-500' };

		const lastDigit = days % 10;
		const lastTwo = days % 100;
		let word = 'дней';
		let prefix = 'Осталось';
		if (lastDigit === 1 && lastTwo !== 11) {
			word = 'день';
			prefix = 'Остался';
		} else if ([2, 3, 4].includes(lastDigit) && ![12, 13, 14].includes(lastTwo)) {
			word = 'дня';
		}

		return {
			text: `${prefix} ${days} ${word}`,
			class: days <= 3 ? 'text-amber-500' : 'text-emerald-600'
		};
	}
</script>

<div class="mx-auto max-w-7xl space-y-6 p-6 print:hidden">
	<div class="mb-2 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
		<div>
			<h1 class="text-2xl font-black tracking-tight text-slate-900 uppercase">
				Индивидуальные ведомости
			</h1>
			<p class="mt-1 text-sm font-medium text-slate-500 italic">
				Выдача и учет «бегунков» для пересдач и ликвидации задолженностей
			</p>
		</div>
		<div class="flex gap-2">
			{#if data.isAdmin}
				<button
					onclick={() => (isIssueModalOpen = true)}
					class="flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-xs font-black tracking-widest text-white uppercase shadow-lg shadow-blue-200 transition-all hover:bg-blue-700 active:scale-95"
				>
					<Plus class="h-4 w-4" />
					Выдать бегунок
				</button>
			{/if}
		</div>
	</div>

	<div class="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
		<div
			class="flex flex-col items-center justify-between gap-4 border-b border-slate-100 bg-slate-50/50 p-4 lg:flex-row"
		>
			<div
				class="no-scrollbar flex w-full gap-1.5 overflow-x-auto rounded-xl bg-slate-100 p-1 lg:w-auto"
			>
				<button
					onclick={() => (currentFilter = 'all')}
					class="rounded-lg px-4 py-2 text-xs font-black tracking-widest uppercase transition-all {currentFilter ===
					'all'
						? 'bg-white text-blue-600 shadow-sm'
						: 'text-slate-500 hover:text-slate-700'}"
				>
					Все
				</button>
				<button
					onclick={() => (currentFilter = 'active')}
					class="rounded-lg px-4 py-2 text-xs font-black tracking-widest uppercase transition-all {currentFilter ===
					'active'
						? 'bg-white text-blue-600 shadow-sm'
						: 'text-slate-500 hover:text-slate-700'}"
				>
					Активные
				</button>
				<button
					onclick={() => (currentFilter = 'closed')}
					class="rounded-lg px-4 py-2 text-xs font-black tracking-widest uppercase transition-all {currentFilter ===
					'closed'
						? 'bg-white text-blue-600 shadow-sm'
						: 'text-slate-500 hover:text-slate-700'}"
				>
					Закрытые
				</button>
			</div>

			<div class="group relative w-full lg:w-80">
				<Search
					class="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-blue-500"
				/>
				<input
					type="text"
					placeholder="Поиск по ФИО или предмету..."
					bind:value={searchTerm}
					class="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-4 pl-10 text-sm font-medium shadow-sm transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
				/>
			</div>
		</div>

		<div class="overflow-x-auto">
			<table class="w-full border-collapse text-left">
				<thead class="bg-slate-50">
					<tr>
						<th class="w-12 border-b border-slate-100 px-6 py-4"></th>
						<th
							class="border-b border-slate-100 px-6 py-4 text-[10px] font-black tracking-widest text-slate-400 uppercase"
							>Студент / Группа</th
						>
						<th
							class="border-b border-slate-100 px-6 py-4 text-[10px] font-black tracking-widest text-slate-400 uppercase"
							>Предмет / Преподаватель</th
						>
						<th
							class="border-b border-slate-100 px-6 py-4 text-[10px] font-black tracking-widest text-slate-400 uppercase"
							>Срок действия</th
						>
						<th
							class="border-b border-slate-100 px-6 py-4 text-[10px] font-black tracking-widest text-slate-400 uppercase"
							>Статус / Оценка</th
						>
						<th
							class="border-b border-slate-100 px-6 py-4 text-[10px] font-black tracking-widest text-slate-400 uppercase"
						></th>
					</tr>
				</thead>
				<tbody class="divide-y divide-slate-50">
					{#each filteredSheets as sheet, i (sheet.id)}
						{@const status = statusMap[sheet.status]}
						<tr
							in:fly={{ y: 10, delay: i * 30 }}
							class="group transition-colors hover:bg-slate-50/50"
						>
							<td class="w-12 px-6 py-4">
								<label for="check-{sheet.id}" class="sr-only">Выбрать бегунок</label>
								<input
									id="check-{sheet.id}"
									type="checkbox"
									checked={selectedSheetIds.includes(sheet.id)}
									onchange={(e) => {
										if (e.currentTarget.checked) {
											selectedSheetIds = [...selectedSheetIds, sheet.id];
										} else {
											selectedSheetIds = selectedSheetIds.filter((id) => id !== sheet.id);
										}
									}}
									class="h-4 w-4 cursor-pointer rounded border-slate-300 text-blue-600 focus:ring-blue-500"
								/>
							</td>
							<td class="px-6 py-4">
								<div class="font-black tracking-tight text-slate-900 uppercase">
									{sheet.studentName}
								</div>
								<div class="mt-0.5 text-[10px] font-black tracking-widest text-blue-600 uppercase">
									{sheet.group}
								</div>
							</td>
							<td class="px-6 py-4">
								<div class="font-bold text-slate-700">{sheet.subject}</div>
								<div class="mt-0.5 flex items-center gap-1.5 text-xs font-medium text-slate-400">
									<User class="h-3 w-3" />
									{sheet.teacher}
								</div>
							</td>
							<td class="px-6 py-4">
								<div class="text-xs font-bold text-slate-600">
									{sheet.issueDate} — {sheet.expiryDate}
								</div>
								{#if sheet.status === 'issued'}
									{@const info = getRemainingInfo(sheet.expiryDate)}
									<div class="text-[9px] font-black uppercase {info.class} mt-1">{info.text}</div>
								{/if}
							</td>
							<td class="px-6 py-4">
								<div class="flex items-center gap-3">
									<span
										class="flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[10px] font-black tracking-widest uppercase {status.class}"
									>
										<status.icon class="h-3 w-3" />
										{status.label}
									</span>
									{#if sheet.grade}
										<span
											class="flex h-8 w-8 items-center justify-center rounded-full bg-slate-900 text-xs font-black text-white shadow-lg shadow-slate-200"
										>
											{sheet.grade}
										</span>
									{/if}
								</div>
							</td>
							<td class="px-6 py-4 text-right">
								<div class="flex justify-end gap-2">
									{#if data.isAdmin && sheet.status === 'issued'}
										<button
											onclick={() => openCloseModal(sheet)}
											class="rounded-lg bg-slate-900 px-4 py-1.5 text-[10px] font-black tracking-widest text-white uppercase shadow-md transition-all hover:bg-blue-600 active:scale-95"
										>
											Закрыть
										</button>
									{/if}
									<button
										onclick={() => {
											sheetsToPrint = [sheet];
										}}
										title="Распечатать бегунок"
										class="rounded-lg p-2 text-slate-400 transition-all hover:bg-blue-50 hover:text-blue-600"
									>
										<Printer class="h-4 w-4" />
									</button>
								</div>
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</div>
</div>

<!-- Issue Modal -->
{#if isIssueModalOpen}
	<div
		transition:fade
		class="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-[2px]"
	>
		<div
			transition:fly={{ y: 20 }}
			class="w-full max-w-xl overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-2xl"
		>
			<div
				class="flex items-center justify-between border-b border-slate-50 bg-slate-50/50 px-8 py-6"
			>
				<h2 class="text-xl font-black tracking-tight text-slate-900 uppercase">
					Выдача индивидуальной ведомости
				</h2>
				<button
					onclick={() => (isIssueModalOpen = false)}
					class="text-slate-400 transition-colors hover:text-slate-600"
					><X class="h-6 w-6" /></button
				>
			</div>
			<form
				method="POST"
				action="?/issue"
				use:enhance={() => {
					return async ({ result }) => {
						if (result.type === 'success') {
							isIssueModalOpen = false;
							toast.success('Бегунок успешно выдан студенту');
							await invalidateAll();
						} else if (result.type === 'failure') {
							toast.error((result.data?.message as string) || 'Ошибка при выдаче бегунка');
						}
					};
				}}
				class="space-y-6 p-8"
			>
				<div class="grid grid-cols-1 gap-6 md:grid-cols-2">
					<div class="space-y-1.5">
						<label
							for="studentId"
							class="ml-1 block text-[10px] font-black tracking-widest text-slate-400 uppercase"
							>Студент</label
						>
						<select
							id="studentId"
							name="studentId"
							required
							class="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 font-bold transition-all outline-none focus:ring-2 focus:ring-blue-500"
						>
							{#each data.students as student (student.id)}
								<option value={student.id}>{student.name} ({student.group})</option>
							{/each}
						</select>
					</div>
					<div class="space-y-1.5">
						<label
							for="teacher"
							class="ml-1 block text-[10px] font-black tracking-widest text-slate-400 uppercase"
							>Преподаватель</label
						>
						<select
							id="teacher"
							name="teacher"
							required
							class="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 font-bold transition-all outline-none focus:ring-2 focus:ring-blue-500"
						>
							{#each data.teachers as teacher (teacher.id)}
								<option value={teacher.name}>{teacher.name}</option>
							{/each}
						</select>
					</div>
				</div>

				<div class="space-y-1.5">
					<label
						for="subject"
						class="ml-1 block text-[10px] font-black tracking-widest text-slate-400 uppercase"
						>Предмет</label
					>
					<input
						id="subject"
						name="subject"
						required
						type="text"
						class="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 font-bold transition-all outline-none focus:ring-2 focus:ring-blue-500"
						placeholder="Напр: Дискретная математика"
					/>
				</div>

				<div class="grid grid-cols-2 gap-6">
					<div class="space-y-1.5">
						<label
							for="type"
							class="ml-1 block text-[10px] font-black tracking-widest text-slate-400 uppercase"
							>Тип аттестации</label
						>
						<select
							id="type"
							name="type"
							class="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 font-bold transition-all outline-none focus:ring-2 focus:ring-blue-500"
						>
							<option value="exam">Экзамен</option>
							<option value="credit">Зачет</option>
						</select>
					</div>
					<div class="space-y-1.5">
						<label
							for="expiryDate"
							class="ml-1 block text-[10px] font-black tracking-widest text-slate-400 uppercase"
							>Действует до</label
						>
						<input
							id="expiryDate"
							name="expiryDate"
							required
							type="date"
							min={new Date().toISOString().split('T')[0]}
							class="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 font-bold transition-all outline-none focus:ring-2 focus:ring-blue-500"
						/>
					</div>
				</div>

				<div class="flex justify-end gap-3 border-t border-slate-100 pt-6">
					<button
						type="button"
						onclick={() => (isIssueModalOpen = false)}
						class="rounded-2xl bg-slate-100 px-8 py-3 text-xs font-black tracking-widest text-slate-400 uppercase transition-colors hover:bg-slate-200"
						>Отмена</button
					>
					<button
						type="submit"
						class="rounded-2xl bg-blue-600 px-8 py-3 text-xs font-black tracking-widest text-white uppercase shadow-xl shadow-blue-200 transition-all hover:bg-blue-700 active:scale-95"
						>Распечатать и выдать</button
					>
				</div>
			</form>
		</div>
	</div>
{/if}

<!-- Close Modal -->
{#if isCloseModalOpen}
	<div
		transition:fade
		class="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-[2px]"
	>
		<div
			transition:scale
			class="w-full max-w-sm overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-2xl"
		>
			<div class="space-y-6 p-8 text-center">
				<div
					class="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-blue-50 text-blue-600 shadow-inner"
				>
					<CheckCircle class="h-10 w-10" />
				</div>
				<div>
					<h2 class="text-xl font-black tracking-tight text-slate-900 uppercase">
						Закрыть бегунок
					</h2>
					<p class="mt-2 text-sm font-medium text-slate-500">
						Введите полученную оценку для <br />
						<span class="font-bold text-slate-900">{selectedSheet?.studentName}</span>
					</p>
				</div>

				<form
					method="POST"
					action="?/close"
					use:enhance={() => {
						return async ({ result }) => {
							if (result.type === 'success') {
								isCloseModalOpen = false;
								toast.success('Результат занесен в ведомость');
								await invalidateAll();
							}
						};
					}}
					class="space-y-6"
				>
					<input type="hidden" name="id" value={selectedSheet?.id} />
					<div class="flex justify-center gap-3">
						{#each [2, 3, 4, 5] as v (v)}
							<label class="group relative cursor-pointer">
								<input type="radio" name="grade" value={v} required class="peer sr-only" />
								<div
									class="flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-slate-100 bg-slate-50 text-xl font-black text-slate-400 shadow-sm transition-all group-hover:border-blue-200 peer-checked:border-slate-900 peer-checked:bg-slate-900 peer-checked:text-white active:scale-95"
								>
									{v}
								</div>
							</label>
						{/each}
					</div>

					<div class="flex gap-3 pt-4">
						<button
							type="button"
							onclick={() => (isCloseModalOpen = false)}
							class="flex-1 rounded-2xl bg-slate-100 py-3 text-xs font-black tracking-widest text-slate-400 uppercase transition-colors hover:bg-slate-200"
							>Отмена</button
						>
						<button
							type="submit"
							class="flex-1 rounded-2xl bg-slate-900 py-3 text-xs font-black tracking-widest text-white uppercase shadow-xl shadow-slate-200 transition-all hover:bg-slate-800 active:scale-95"
							>Сохранить</button
						>
					</div>
				</form>
			</div>
		</div>
	</div>
{/if}

{#if selectedSheetIds.length > 0}
	<div
		transition:fly={{ y: 20 }}
		class="fixed bottom-6 left-1/2 z-30 flex -translate-x-1/2 items-center gap-4 rounded-2xl border border-slate-800 bg-slate-900 px-6 py-3 text-white shadow-2xl print:hidden"
	>
		<span class="text-xs font-bold"
			>Выбрано: <span class="font-black text-blue-400">{selectedSheetIds.length}</span></span
		>
		<button
			onclick={() => {
				sheetsToPrint = data.sheets.filter((s) => selectedSheetIds.includes(s.id)).slice(0, 3);
			}}
			class="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-1.5 text-xs font-black tracking-widest text-white uppercase shadow-lg transition-all hover:bg-blue-700 active:scale-95"
		>
			<Printer class="h-3.5 w-3.5" />
			Печать {selectedSheetIds.length > 3 ? '(первые 3)' : ''}
		</button>
		<button
			onclick={() => (selectedSheetIds = [])}
			class="text-xs font-bold text-slate-400 underline hover:text-slate-200"
		>
			Сбросить
		</button>
	</div>
{/if}

<!-- Print Preview Modal -->
{#if sheetsToPrint.length > 0}
	<div
		class="fixed inset-0 z-50 flex flex-col items-center overflow-y-auto bg-slate-900/60 p-4 backdrop-blur-sm sm:p-8 print:static print:overflow-visible print:bg-transparent print:p-0"
	>
		<!-- Panel Header (Hidden on Print) -->
		<div
			class="mt-4 flex w-full max-w-2xl shrink-0 items-center justify-between rounded-t-2xl border-b border-slate-100 bg-white px-6 py-4 shadow-xl sm:mt-0 print:hidden"
		>
			<div class="flex items-center gap-2">
				<Printer class="h-5 w-5 text-blue-600" />
				<span class="text-sm font-black tracking-tight text-slate-900 uppercase"
					>Предпросмотр печати ({sheetsToPrint.length} на странице)</span
				>
			</div>
			<div class="flex items-center gap-2">
				<button
					onclick={() => window.print()}
					class="rounded-xl bg-blue-600 px-5 py-2 text-xs font-black tracking-widest text-white uppercase shadow-lg shadow-blue-200 transition-all hover:bg-blue-700 active:scale-95"
				>
					Печать
				</button>
				<button
					onclick={() => (sheetsToPrint = [])}
					class="rounded-lg p-2 text-slate-400 transition-colors hover:text-slate-600"
				>
					<X class="h-5 w-5" />
				</button>
			</div>
		</div>

		<!-- Printable Sheet Container containing up to 3 templates -->
		<div
			class="flex w-full max-w-2xl shrink-0 flex-col divide-y divide-dashed divide-gray-400 rounded-b-2xl bg-white font-serif leading-tight text-black shadow-2xl print:divide-gray-400 print:rounded-none print:p-0 print:shadow-none"
		>
			{#each sheetsToPrint as sheetToPrint (sheetToPrint.id)}
				<div class="box-border px-6 py-3 sm:px-8 print:px-0 print:py-1.5">
					<!-- Шапка и блок справа вверху -->
					<div class="relative mb-2">
						<div class="space-y-0.5 pr-16 text-center leading-tight">
							<div class="text-[9px] font-bold sm:text-[10px]">
								{data.settings?.print_header_line1 ||
									'Негосударственное аккредитованное некоммерческое'}
							</div>
							<div class="text-[9px] font-bold sm:text-[10px]">
								{data.settings?.print_header_line2 ||
									'частное образовательное учреждение высшего образования'}
							</div>
							<div class="text-[9px] font-bold sm:text-[10px]">
								{data.settings?.print_header_line3 ||
									'«Академия маркетинга и социально-информационных технологий – ИМСИТ'}
							</div>
							<div class="text-[9px] font-bold sm:text-[10px]">
								{data.settings?.print_header_line4 || '(г. Краснодар)'}
							</div>
							<div class="text-[9px] font-bold sm:text-[10px]">
								{data.settings?.print_header_line5 || 'г. Краснодар'}
							</div>
						</div>
						<div
							class="absolute top-0 right-0 border border-black p-1 text-left text-[8px] leading-none font-bold sm:text-[9px]"
						>
							<div>Первичный</div>
							<div>Повторный</div>
							<div>Комиссия</div>
						</div>
					</div>

					<!-- Название -->
					<div class="mb-2.5 space-y-0.5 text-center">
						<div class="text-[11px] font-bold tracking-wide sm:text-xs">
							АТТЕСТАЦИОННЫЙ ЛИСТ № <span
								class="px-1 font-mono text-[11px] font-bold underline underline-offset-2 sm:text-xs"
								>{sheetToPrint.id
									? sheetToPrint.id.replace(/\D/g, '').slice(0, 4) || '4689'
									: '____'}</span
							>
						</div>
						<div class="font-sans text-[8px] leading-tight text-slate-800 sm:text-[9px]">
							(для сдачи зачета или экзамена вне группы, подшивается к основной ведомости группы)
						</div>
					</div>

					<!-- Поля данных -->
					<div class="space-y-1.5 text-[10px] sm:text-[11px]">
						<div class="leading-snug">
							Факультет <span
								class="px-1.5 font-sans text-[10px] font-bold underline underline-offset-2 sm:text-[11px]"
								>ФИТИ</span
							>
							курс
							<span
								class="px-1.5 font-sans text-[10px] font-bold underline underline-offset-2 sm:text-[11px]"
								>{sheetToPrint.group
									? Math.ceil(parseInt(sheetToPrint.group.replace(/\D/g, '')) / 10) || '1'
									: '1'}</span
							>
							группа
							<span
								class="px-1.5 font-sans text-[10px] font-bold underline underline-offset-2 sm:text-[11px]"
								>{sheetToPrint.group}</span
							>
							<span class="px-4 font-bold underline underline-offset-2"></span>
						</div>

						<div>
							<div class="flex items-end">
								<span class="shrink-0">Дисциплина</span>
								<span
									class="ml-1.5 grow truncate border-b border-black pb-0.5 text-center font-sans text-[10px] font-bold sm:text-[11px]"
									>{sheetToPrint.subject}</span
								>
							</div>
						</div>

						<div>
							<div class="flex items-end">
								<span class="shrink-0">Экзаменатор</span>
								<span
									class="ml-1.5 grow truncate border-b border-black pb-0.5 text-center font-sans text-[10px] font-bold sm:text-[11px]"
									>{sheetToPrint.teacher}</span
								>
							</div>
							<div class="mt-0.5 text-center font-sans text-[8px] text-slate-600">
								(ученое звание, фамилия инициалы)
							</div>
						</div>

						<div>
							<div class="flex items-end">
								<span class="shrink-0">Фамилия и инициалы студента</span>
								<span
									class="ml-1.5 grow truncate border-b border-black pb-0.5 text-center font-sans text-[10px] font-bold sm:text-[11px]"
									>{sheetToPrint.studentName}</span
								>
							</div>
						</div>

						<div class="grid grid-cols-2 gap-2">
							<div class="flex items-end">
								<span class="shrink-0">№ зач. книжки</span>
								<span
									class="ml-1 grow border-b border-black pb-0.5 text-center font-sans text-[10px] font-bold sm:text-[11px]"
								>
									{sheetToPrint.studentId
										? sheetToPrint.studentId.replace(/\D/g, '').slice(0, 6) || '220415'
										: '______'}
								</span>
							</div>
							<div class="flex items-end">
								<span class="shrink-0">Действительно до</span>
								<span
									class="ml-1 grow border-b border-black pb-0.5 text-center font-sans text-[10px] font-bold sm:text-[11px]"
								>
									{sheetToPrint.expiryDate
										? new Date(sheetToPrint.expiryDate).toLocaleDateString('ru-RU')
										: '__________'}
								</span>
							</div>
						</div>

						<div>
							<div class="flex max-w-xs items-end">
								<span class="shrink-0">Дата выдачи</span>
								<span
									class="ml-1.5 grow border-b border-black pb-0.5 text-center font-sans text-[10px] font-bold sm:text-[11px]"
								>
									{sheetToPrint.issueDate
										? new Date(sheetToPrint.issueDate).toLocaleDateString('ru-RU')
										: '__________'}
								</span>
							</div>
						</div>
					</div>

					<!-- Подписи -->
					<div class="mt-2.5 space-y-2 pt-0.5 text-[10px] sm:text-[11px]">
						<div class="flex items-end justify-between">
							<span>Директор Академического колледжа</span>
							<span class="inline-block w-36 border-b border-black sm:w-44"></span>
						</div>

						<div class="flex items-end justify-between gap-2 pt-0.5">
							<div class="flex grow items-end">
								<span class="shrink-0">Оценка</span>
								<span
									class="ml-1.5 grow border-b border-black pb-0.5 text-center font-sans text-[10px] font-bold sm:text-[11px]"
								>
									{sheetToPrint.grade
										? `${sheetToPrint.grade} (${sheetToPrint.grade === 5 ? 'отлично' : sheetToPrint.grade === 4 ? 'хорошо' : sheetToPrint.grade === 3 ? 'удовл.' : 'неуд.'})`
										: ''}
								</span>
							</div>
							<div class="flex w-32 shrink-0 items-end sm:w-36">
								<span class="shrink-0">Дата сдачи</span>
								<span class="ml-1.5 grow border-b border-black"></span>
							</div>
						</div>

						<div class="flex items-end pt-0.5">
							<span class="shrink-0">Подпись экзаменатора</span>
							<span class="ml-1.5 grow border-b border-black"></span>
						</div>
					</div>
				</div>
			{/each}
		</div>
	</div>
{/if}
