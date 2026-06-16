<script lang="ts">
	import {
		Search,
		Filter,
		Plus,
		Edit,
		Trash2,
		X,
		ChevronLeft,
		ChevronRight,
		UserPlus,
		ShieldCheck,
		Key,
		AtSign,
		FileText,
		Upload,
		Check
	} from 'lucide-svelte';
	import { toast } from 'svelte-sonner';
	import { fly, fade, slide } from 'svelte/transition';
	import { page } from '$app/state';
	import { goto, invalidateAll } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { enhance } from '$app/forms';

	interface Student {
		id: string;
		name: string;
		group: string;
		course: number;
		email: string;
		phone: string;
		status: string;
		gpa: number;
	}

	interface ParsedStudent {
		name: string;
		gpa: number;
		specialty: string;
		suggestedGroup: string;
	}

	let { data } = $props();

	let isModalOpen = $state(false);
	let isAccountModalOpen = $state(false);
	let isImportModalOpen = $state(false);
	let editingStudent = $state<Student | null>(null);
	let studentForAccount = $state<Student | null>(null);
	let searchTerm = $state(page.url.searchParams.get('search') || '');

	let parsedStudentsList = $state<ParsedStudent[]>([]);
	let isParsing = $state(false);
	let customYearInput = $state('2022');
	let importTargetGroup = $state('ИСП-101');
	let createGroupAutomatically = $state(true);
	let importEnrollMode = $state('no_group');
	let previewCurrentPage = $state(1);
	const previewPageSize = 25;

	let paginatedPreviewList = $derived(
		parsedStudentsList.slice(
			(previewCurrentPage - 1) * previewPageSize,
			previewCurrentPage * previewPageSize
		)
	);

	let visiblePages = $derived.by(() => {
		const total = Math.ceil(parsedStudentsList.length / previewPageSize);
		if (total <= 0) return [1];
		const len = Math.min(5, total);
		return Array.from({ length: len }, (_, i) => {
			if (total <= 5) return i + 1;
			if (previewCurrentPage <= 3) return i + 1;
			if (previewCurrentPage >= total - 2) return total - 4 + i;
			return previewCurrentPage - 2 + i;
		});
	});

	let mainCurrentPage = $state(1);
	const mainPageSize = 20;

	const paginatedStudents = $derived(
		data.students.slice((mainCurrentPage - 1) * mainPageSize, mainCurrentPage * mainPageSize)
	);

	const mainVisiblePages = $derived.by(() => {
		const total = Math.ceil(data.students.length / mainPageSize);
		if (total <= 0) return [1];
		const len = Math.min(5, total);
		return Array.from({ length: len }, (_, i) => {
			if (total <= 5) return i + 1;
			if (mainCurrentPage <= 3) return i + 1;
			if (mainCurrentPage >= total - 2) return total - 4 + i;
			return mainCurrentPage - 2 + i;
		});
	});

	const statusStyles: Record<string, string> = {
		active: 'bg-emerald-100 text-emerald-700',
		academic_leave: 'bg-amber-100 text-amber-700',
		expelled: 'bg-red-100 text-red-700'
	};

	const statusLabels: Record<string, string> = {
		active: 'Обучается',
		academic_leave: 'Академ. отпуск',
		expelled: 'Отчислен'
	};

	function handleSearch() {
		mainCurrentPage = 1;
		const url = new URL(page.url);
		if (searchTerm) {
			url.searchParams.set('search', searchTerm);
		} else {
			url.searchParams.delete('search');
		}
		goto(resolve(url.pathname + url.search), {
			replaceState: true,
			keepFocus: true,
			invalidateAll: true
		});
	}

	function openEditModal(student: Student) {
		editingStudent = student;
		isModalOpen = true;
	}

	function openAddModal() {
		editingStudent = null;
		isModalOpen = true;
	}

	function openAccountModal(student: Student) {
		studentForAccount = student;
		isAccountModalOpen = true;
	}

	function hasAccount(studentId: string) {
		return data.users.some((u) => u.studentId === studentId);
	}

	$effect(() => {
		const debounce = setTimeout(() => {
			handleSearch();
		}, 300);
		return () => clearTimeout(debounce);
	});
</script>

<div class="mx-auto flex h-[calc(100vh-4rem)] max-w-7xl flex-col p-6">
	<div class="mb-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
		<div>
			<h1 class="text-2xl font-bold text-gray-900">Студенты</h1>
			<p class="mt-1 text-sm text-gray-500">Управление контингентом и учетными записями</p>
		</div>
		<div class="flex gap-2">
			<button
				onclick={() => {
					parsedStudentsList = [];
					isImportModalOpen = true;
				}}
				class="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm transition-all hover:bg-gray-50 active:scale-95"
			>
				<FileText class="h-4 w-4 text-blue-600" />
				Импорт из приказа (PDF)
			</button>
			<button
				onclick={openAddModal}
				class="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-all hover:bg-blue-700 active:scale-95"
			>
				<Plus class="h-4 w-4" />
				Добавить студента
			</button>
		</div>
	</div>

	<div
		class="flex flex-1 flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm"
	>
		<div
			class="flex flex-col items-center justify-between gap-4 border-b border-gray-200 bg-gray-50/50 p-4 sm:flex-row"
		>
			<div class="relative w-full sm:w-96">
				<Search class="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-400" />
				<input
					type="text"
					placeholder="Поиск по ФИО или группе..."
					bind:value={searchTerm}
					class="w-full rounded-lg border border-gray-300 bg-white py-2 pr-4 pl-9 text-sm transition-all focus:border-transparent focus:ring-2 focus:ring-blue-500 focus:outline-none"
				/>
			</div>
			<button
				class="flex w-full items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 sm:w-auto"
			>
				<Filter class="h-4 w-4" />
				Фильтры
			</button>
		</div>

		<div class="custom-scrollbar flex-1 overflow-auto">
			<table class="w-full border-collapse text-left">
				<thead class="sticky top-0 z-10 bg-gray-50 shadow-sm">
					<tr>
						<th class="px-6 py-3 text-xs font-semibold tracking-wider text-gray-500 uppercase"
							>ФИО</th
						>
						<th class="px-6 py-3 text-xs font-semibold tracking-wider text-gray-500 uppercase"
							>Группа</th
						>
						<th class="px-6 py-3 text-xs font-semibold tracking-wider text-gray-500 uppercase"
							>Аккаунт</th
						>
						<th class="px-6 py-3 text-xs font-semibold tracking-wider text-gray-500 uppercase"
							>Курс</th
						>
						<th
							class="px-6 py-3 text-center text-xs font-semibold tracking-wider text-gray-500 uppercase"
							>GPA</th
						>
						<th class="px-6 py-3 text-xs font-semibold tracking-wider text-gray-500 uppercase"
							>Статус</th
						>
						<th
							class="px-6 py-3 text-right text-xs font-semibold tracking-wider text-gray-500 uppercase"
							>Действия</th
						>
					</tr>
				</thead>
				<tbody class="divide-y divide-gray-200 bg-white">
					{#each paginatedStudents as student (student.id)}
						<tr class="group transition-colors hover:bg-gray-50">
							<td class="px-6 py-4 whitespace-nowrap">
								<div class="font-medium text-gray-900">{student.name}</div>
								<div class="mt-0.5 font-mono text-[10px] tracking-tighter text-gray-400 uppercase">
									{student.id}
								</div>
							</td>
							<td class="px-6 py-4 text-sm whitespace-nowrap text-gray-700">
								<span class="rounded bg-gray-100 px-2 py-0.5 font-medium text-gray-600"
									>{student.group}</span
								>
							</td>
							<td class="px-6 py-4 whitespace-nowrap">
								{#if hasAccount(student.id)}
									<span
										class="inline-flex items-center gap-1.5 rounded border border-emerald-100 bg-emerald-50 px-2 py-1 text-[10px] font-bold tracking-wider text-emerald-600 uppercase"
									>
										<ShieldCheck class="h-3 w-3" /> Активен
									</span>
								{:else}
									<button
										onclick={() => openAccountModal(student)}
										class="inline-flex items-center gap-1.5 rounded border border-gray-100 bg-gray-50 px-2 py-1 text-[10px] font-bold tracking-wider text-gray-400 uppercase transition-colors hover:border-blue-100 hover:bg-blue-50 hover:text-blue-600"
									>
										<UserPlus class="h-3 w-3" /> Создать
									</button>
								{/if}
							</td>
							<td class="px-6 py-4 text-sm whitespace-nowrap text-gray-700"
								>{student.course} курс</td
							>
							<td class="px-6 py-4 text-center whitespace-nowrap">
								<span
									class="font-bold {student.gpa >= 4.5
										? 'text-emerald-600'
										: student.gpa < 3.5
											? 'text-rose-500'
											: 'text-blue-600'}"
								>
									{student.gpa.toFixed(1)}
								</span>
							</td>
							<td class="px-6 py-4 whitespace-nowrap">
								<span
									class="rounded-full px-2.5 py-1 text-[11px] font-bold tracking-wider uppercase {statusStyles[
										student.status
									]}"
								>
									{statusLabels[student.status]}
								</span>
							</td>
							<td class="px-6 py-4 text-right whitespace-nowrap">
								<div class="flex justify-end gap-2">
									<button
										onclick={() => openEditModal(student)}
										class="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-blue-50 hover:text-blue-600"
										title="Редактировать"
									>
										<Edit class="h-4 w-4" />
									</button>
									<form
										method="POST"
										action="?/delete"
										use:enhance={() => {
											return async ({ result }) => {
												if (result.type === 'success') {
													toast.success('Студент удален');
													await invalidateAll();
												}
											};
										}}
									>
										<input type="hidden" name="id" value={student.id} />
										<button
											type="submit"
											class="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
											title="Удалить"
										>
											<Trash2 class="h-4 w-4" />
										</button>
									</form>
								</div>
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
			{#if data.students.length === 0}
				<div class="flex flex-col items-center gap-2 p-12 text-center text-gray-500">
					<Search class="h-12 w-12 text-gray-200" />
					<p>Студенты не найдены</p>
				</div>
			{/if}
		</div>

		<div
			class="flex shrink-0 flex-col items-center justify-between gap-3 border-t border-gray-200 bg-white p-4 sm:flex-row"
		>
			<div class="flex items-center gap-2 text-xs font-medium text-gray-500">
				<span>Всего: <strong class="text-gray-900">{data.students.length}</strong></span>
				{#if data.students.length > 0}
					<span class="text-gray-300">|</span>
					<span
						>Показаны: <strong class="text-gray-900"
							>{(mainCurrentPage - 1) * mainPageSize + 1}—{Math.min(
								mainCurrentPage * mainPageSize,
								data.students.length
							)}</strong
						></span
					>
				{/if}
			</div>
			<div class="flex max-w-full items-center gap-1.5 overflow-x-auto">
				<button
					onclick={() => mainCurrentPage--}
					disabled={mainCurrentPage <= 1}
					class="flex shrink-0 items-center gap-1 rounded-lg border border-gray-200 p-1.5 pr-2.5 text-xs font-bold text-gray-600 transition-all hover:bg-gray-50 active:scale-95 disabled:opacity-30"
				>
					<ChevronLeft class="h-3.5 w-3.5" /> Назад
				</button>
				<div class="flex items-center gap-1">
					{#each mainVisiblePages as pageNum (pageNum)}
						<button
							onclick={() => (mainCurrentPage = pageNum)}
							class="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold transition-all {mainCurrentPage ===
							pageNum
								? 'bg-blue-600 text-white shadow-sm'
								: 'text-gray-600 hover:bg-gray-100'}"
						>
							{pageNum}
						</button>
					{/each}
				</div>
				<button
					onclick={() => mainCurrentPage++}
					disabled={mainCurrentPage >= Math.ceil(data.students.length / mainPageSize)}
					class="flex shrink-0 items-center gap-1 rounded-lg border border-gray-200 p-1.5 pl-2.5 text-xs font-bold text-gray-600 transition-all hover:bg-gray-50 active:scale-95 disabled:opacity-30"
				>
					Вперед <ChevronRight class="h-3.5 w-3.5" />
				</button>
			</div>
		</div>
	</div>
</div>

{#if isModalOpen}
	<div
		transition:fade={{ duration: 200 }}
		class="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-[2px]"
	>
		<div
			transition:fly={{ y: 20, duration: 300 }}
			class="w-full max-w-lg overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-2xl"
		>
			<div
				class="flex items-center justify-between border-b border-gray-100 bg-gray-50/50 px-6 py-4"
			>
				<h2 class="text-lg font-bold text-gray-900">
					{editingStudent ? 'Редактирование студента' : 'Добавление студента'}
				</h2>
				<button
					onclick={() => (isModalOpen = false)}
					class="rounded-full p-1 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
				>
					<X class="h-5 w-5" />
				</button>
			</div>

			<form
				method="POST"
				action={editingStudent ? '?/update' : '?/add'}
				use:enhance={() => {
					return async ({ result }) => {
						if (result.type === 'success') {
							isModalOpen = false;
							toast.success(editingStudent ? 'Данные обновлены' : 'Студент успешно добавлен');
							await invalidateAll();
						}
					};
				}}
				class="space-y-5 p-6"
			>
				{#if editingStudent}
					<input type="hidden" name="id" value={editingStudent.id} />
				{/if}

				<div class="space-y-1.5">
					<label for="name" class="ml-1 block text-sm font-semibold text-gray-700"
						>ФИО полностью</label
					>
					<input
						id="name"
						required
						name="name"
						type="text"
						value={editingStudent?.name || ''}
						class="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 transition-all outline-none focus:border-transparent focus:ring-2 focus:ring-blue-500"
						placeholder="Иванов Иван Иванович"
					/>
				</div>

				{#if editingStudent}
					<div class="grid grid-cols-2 gap-4">
						<div class="space-y-1.5">
							<label for="group" class="ml-1 block text-sm font-semibold text-gray-700"
								>Группа</label
							>
							<select
								id="group"
								name="group"
								class="w-full appearance-none rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 transition-all outline-none focus:border-transparent focus:ring-2 focus:ring-blue-500"
							>
								{#each data.groups as group (group.id)}
									<option value={group.name} selected={editingStudent?.group === group.name}
										>{group.name}</option
									>
								{/each}
							</select>
						</div>
						<div class="space-y-1.5">
							<label for="course" class="ml-1 block text-sm font-semibold text-gray-700">Курс</label
							>
							<select
								id="course"
								name="course"
								class="w-full appearance-none rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 transition-all outline-none focus:border-transparent focus:ring-2 focus:ring-blue-500"
							>
								{#each [1, 2, 3, 4, 5, 6] as c (c)}
									<option value={c} selected={editingStudent?.course === c}>{c} курс</option>
								{/each}
							</select>
						</div>
					</div>
				{:else}
					<div class="space-y-1.5">
						<label for="group" class="ml-1 block text-sm font-semibold text-gray-700">Группа</label>
						<select
							id="group"
							name="group"
							class="w-full appearance-none rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 transition-all outline-none focus:border-transparent focus:ring-2 focus:ring-blue-500"
						>
							{#each data.groups as group (group.id)}
								<option value={group.name}>{group.name}</option>
							{/each}
						</select>
						<p class="mt-1 ml-1 text-xs text-gray-500">
							Курс будет автоматически определен из выбранной группы
						</p>
					</div>
				{/if}

				<div class="grid grid-cols-2 gap-4">
					<div class="space-y-1.5">
						<label for="email" class="ml-1 block text-sm font-semibold text-gray-700">Email</label>
						<input
							id="email"
							name="email"
							type="email"
							value={editingStudent?.email || ''}
							class="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 transition-all outline-none focus:border-transparent focus:ring-2 focus:ring-blue-500"
							placeholder="student@edu.ru"
						/>
					</div>
					<div class="space-y-1.5">
						<label for="phone" class="ml-1 block text-sm font-semibold text-gray-700">Телефон</label
						>
						<input
							id="phone"
							name="phone"
							type="tel"
							value={editingStudent?.phone || ''}
							class="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 transition-all outline-none focus:border-transparent focus:ring-2 focus:ring-blue-500"
							placeholder="+7 (999) 000-00-00"
						/>
					</div>
				</div>

				<div class="space-y-1.5">
					<label for="status" class="ml-1 block text-sm font-semibold text-gray-700"
						>Статус обучения</label
					>
					<select
						id="status"
						name="status"
						class="w-full appearance-none rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 transition-all outline-none focus:border-transparent focus:ring-2 focus:ring-blue-500"
					>
						{#each Object.entries(statusLabels) as [val, label] (val)}
							<option value={val} selected={editingStudent?.status === val}>{label}</option>
						{/each}
					</select>
				</div>

				<div class="flex justify-end gap-3 border-t border-gray-100 pt-6">
					<button
						type="button"
						onclick={() => (isModalOpen = false)}
						class="rounded-xl bg-gray-100 px-6 py-2.5 text-sm font-bold text-gray-500 transition-colors hover:bg-gray-200"
					>
						Отмена
					</button>
					<button
						type="submit"
						class="rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-blue-200 transition-all hover:bg-blue-700 active:scale-95"
					>
						{editingStudent ? 'Обновить данные' : 'Создать запись'}
					</button>
				</div>
			</form>
		</div>
	</div>
{/if}

{#if isAccountModalOpen}
	<div
		transition:fade={{ duration: 200 }}
		class="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
	>
		<div
			transition:fly={{ y: 20, duration: 300 }}
			class="w-full max-w-md overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-2xl"
		>
			<div
				class="flex items-center justify-between border-b border-gray-100 bg-gray-50/50 px-6 py-4"
			>
				<h2 class="text-lg font-bold text-gray-900">Создание аккаунта</h2>
				<button
					onclick={() => (isAccountModalOpen = false)}
					class="rounded-full p-1 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
				>
					<X class="h-5 w-5" />
				</button>
			</div>

			<form
				method="POST"
				action="?/createAccount"
				use:enhance={() => {
					return async ({ result }) => {
						if (result.type === 'success') {
							isAccountModalOpen = false;
							toast.success('Аккаунт успешно создан');
							await invalidateAll();
						}
					};
				}}
				class="space-y-5 p-6"
			>
				<input type="hidden" name="studentId" value={studentForAccount?.id} />

				<div class="mb-4 flex items-center gap-3 rounded-xl border border-blue-100 bg-blue-50 p-3">
					<div
						class="flex h-10 w-10 items-center justify-center rounded-full bg-blue-600 font-bold text-white"
					>
						{studentForAccount?.name[0]}
					</div>
					<div>
						<p class="text-xs font-bold tracking-widest text-blue-600 uppercase">Студент</p>
						<p class="text-sm leading-tight font-bold text-gray-900">{studentForAccount?.name}</p>
					</div>
				</div>

				<div class="space-y-1.5">
					<label for="username_reg" class="ml-1 block text-sm font-semibold text-gray-700"
						>Логин</label
					>
					<div class="relative">
						<AtSign class="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-400" />
						<input
							id="username_reg"
							required
							name="username"
							type="text"
							class="w-full rounded-xl border border-gray-200 bg-gray-50 py-2.5 pr-4 pl-9 transition-all outline-none focus:border-transparent focus:ring-2 focus:ring-blue-500"
							placeholder="ivanov_ii"
						/>
					</div>
				</div>

				<div class="space-y-1.5">
					<label for="password_reg" class="ml-1 block text-sm font-semibold text-gray-700"
						>Пароль</label
					>
					<div class="relative">
						<Key class="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-400" />
						<input
							id="password_reg"
							required
							name="password"
							type="password"
							class="w-full rounded-xl border border-gray-200 bg-gray-50 py-2.5 pr-4 pl-9 transition-all outline-none focus:border-transparent focus:ring-2 focus:ring-blue-500"
							placeholder="••••••••"
						/>
					</div>
				</div>

				<div class="flex justify-end gap-3 border-t border-gray-100 pt-6">
					<button
						type="button"
						onclick={() => (isAccountModalOpen = false)}
						class="rounded-xl bg-gray-100 px-6 py-2.5 text-sm font-bold text-gray-500 transition-colors hover:bg-gray-200"
					>
						Отмена
					</button>
					<button
						type="submit"
						class="rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-blue-200 transition-all hover:bg-blue-700 active:scale-95"
					>
						Создать аккаунт
					</button>
				</div>
			</form>
		</div>
	</div>
{/if}

<!-- Import from Order PDF Modal -->
{#if isImportModalOpen}
	<div
		transition:fade
		class="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-gray-900/60 p-4 backdrop-blur-sm"
	>
		<div
			transition:fly={{ y: 20 }}
			class="my-8 flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-2xl"
		>
			<div
				class="flex shrink-0 items-center justify-between border-b border-gray-100 bg-gray-50 px-6 py-4"
			>
				<div class="flex items-center gap-2">
					<div class="rounded-lg bg-blue-100 p-2 text-blue-600">
						<FileText class="h-5 w-5" />
					</div>
					<div>
						<h2 class="text-base font-bold tracking-tight text-gray-900 uppercase">
							Импорт студентов из приказа о зачислении
						</h2>
						<p class="text-xs text-gray-500">
							Автоматический парсинг списков абитуриентов из PDF или текстовых матриц
						</p>
					</div>
				</div>
				<button
					onclick={() => {
						isImportModalOpen = false;
						parsedStudentsList = [];
					}}
					class="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
				>
					<X class="h-5 w-5" />
				</button>
			</div>

			<div class="custom-scrollbar flex-1 space-y-6 overflow-y-auto p-6">
				{#if parsedStudentsList.length === 0}
					<!-- Stage 1: Upload / Input Options -->
					<div
						class="flex flex-col items-start justify-between gap-3 rounded-xl border border-gray-200 bg-gray-50 p-4 sm:flex-row sm:items-center"
					>
						<div>
							<label
								for="yearSelect"
								class="block text-xs font-bold tracking-wider text-gray-700 uppercase"
								>Год приказа о зачислении</label
							>
							<p class="text-[10px] text-gray-500">
								Определяет год поступления в названии создаваемых групп (напр. 22-СПО-...)
							</p>
						</div>
						<input
							id="yearSelect"
							type="text"
							bind:value={customYearInput}
							placeholder="2022"
							class="w-full rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-center text-xs font-bold transition-all outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 sm:w-32"
						/>
					</div>

					<div class="grid grid-cols-1 gap-6 md:grid-cols-2">
						<!-- Option A: Embedded Order reference -->
						<div
							class="group relative flex flex-col justify-between space-y-4 overflow-hidden rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 to-indigo-50/50 p-6"
						>
							<div
								class="absolute -right-6 -bottom-6 h-32 w-32 rounded-full bg-blue-500/5 transition-transform duration-500 group-hover:scale-125"
							></div>
							<div>
								<span
									class="rounded-md bg-blue-600 px-2.5 py-1 text-[10px] font-black tracking-widest text-white uppercase shadow-sm"
									>Рекомендуемый способ</span
								>
								<h3 class="mt-3 text-base font-bold text-gray-900">
									Встроенный приказ о зачислении
								</h3>
								<p class="mt-1 text-xs leading-relaxed text-gray-600">
									Использовать загруженный в систему официальный приказ <code
										class="rounded bg-white/80 px-1 py-0.5 font-mono font-bold text-blue-700"
										>prikaz_zachis_spo_dog.pdf</code
									> (содержит свыше 1200 абитуриентов по договорам).
								</p>
							</div>
							<form
								method="POST"
								action="?/parseImport"
								use:enhance={() => {
									isParsing = true;
									return async ({ result, update }) => {
										isParsing = false;
										if (result.type === 'success') {
											const list = (result as { data?: { parsedStudents?: ParsedStudent[] } }).data
												?.parsedStudents;
											if (list) {
												parsedStudentsList = list;
												previewCurrentPage = 1;
												if (
													parsedStudentsList.length > 0 &&
													parsedStudentsList[0]?.suggestedGroup
												) {
													importTargetGroup = parsedStudentsList[0].suggestedGroup;
												}
											}
										} else {
											const msg =
												'data' in result
													? (result as { data?: { message?: string } }).data?.message
													: null;
											toast.error(msg || 'Ошибка при чтении файла');
										}
										await update({ reset: false });
									};
								}}
							>
								<input type="hidden" name="useReferenceFile" value="true" />
								<input type="hidden" name="customYear" value={customYearInput} />
								<button
									type="submit"
									disabled={isParsing}
									class="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-xs font-bold tracking-widest text-white uppercase shadow-md transition-all hover:bg-blue-700 active:scale-95 disabled:opacity-50"
								>
									{#if isParsing}
										<div
											class="h-4 w-4 animate-spin rounded-full border-2 border-white/20 border-t-white"
										></div>
										Анализ документа...
									{:else}
										<Upload class="h-4 w-4" />
										Распознать встроенный файл
									{/if}
								</button>
							</form>
						</div>

						<!-- Option B: Custom File Upload -->
						<div
							class="flex flex-col justify-between space-y-4 rounded-2xl border border-gray-200 bg-white p-6"
						>
							<div>
								<span
									class="rounded-md bg-gray-100 px-2.5 py-1 text-[10px] font-black tracking-widest text-gray-600 uppercase"
									>Сторонний файл</span
								>
								<h3 class="mt-3 text-base font-bold text-gray-900">Загрузить свой PDF-документ</h3>
								<p class="mt-1 text-xs leading-relaxed text-gray-500">
									Выберите локальный файл приказа о зачислении с вашего устройства для
									автоматического посимвольного сканирования.
								</p>
							</div>
							<form
								method="POST"
								action="?/parseImport"
								enctype="multipart/form-data"
								use:enhance={() => {
									isParsing = true;
									return async ({ result, update }) => {
										isParsing = false;
										if (result.type === 'success') {
											const list = result.data?.parsedStudents;
											if (list) {
												parsedStudentsList = list;
												previewCurrentPage = 1;
												if (
													parsedStudentsList.length > 0 &&
													parsedStudentsList[0]?.suggestedGroup
												) {
													importTargetGroup = parsedStudentsList[0].suggestedGroup;
												}
											}
										} else {
											const msg = 'data' in result ? result.data?.message : null;
											toast.error(msg || 'Ошибка при чтении файла');
										}
										await update({ reset: false });
									};
								}}
								class="space-y-3"
							>
								<input type="hidden" name="customYear" value={customYearInput} />
								<input
									required
									type="file"
									name="pdfFile"
									accept=".pdf"
									class="w-full cursor-pointer rounded-xl border border-gray-200 p-1 text-xs text-gray-500 file:mr-3 file:rounded-xl file:border-0 file:bg-gray-50 file:px-3 file:py-2 file:text-xs file:font-bold file:text-gray-700 hover:file:bg-gray-100"
								/>
								<button
									type="submit"
									disabled={isParsing}
									class="flex w-full items-center justify-center gap-2 rounded-xl bg-gray-900 py-2.5 text-xs font-bold tracking-widest text-white uppercase transition-all hover:bg-gray-800 active:scale-95 disabled:opacity-50"
								>
									{#if isParsing}
										<div
											class="h-4 w-4 animate-spin rounded-full border-2 border-white/20 border-t-white"
										></div>
										Чтение данных...
									{:else}
										<Upload class="h-4 w-4" />
										Загрузить и распарсить
									{/if}
								</button>
							</form>
						</div>
					</div>

					<!-- Option C: Manual text matrix pasting -->
					<div class="space-y-3 border-t border-gray-100 pt-6">
						<div>
							<h3 class="text-xs font-bold tracking-widest text-gray-700 uppercase">
								Ручная вставка текстовой таблицы
							</h3>
							<p class="text-xs text-gray-500">
								Если структура PDF защищена от копирования, скопируйте строки таблицы из
								просмотрщика и вставьте сюда:
							</p>
						</div>
						<form
							method="POST"
							action="?/parseImport"
							use:enhance={() => {
								isParsing = true;
								return async ({ result, update }) => {
									isParsing = false;
									if (result.type === 'success') {
										const list = result.data?.parsedStudents;
										if (list) {
											parsedStudentsList = list;
											previewCurrentPage = 1;
											if (parsedStudentsList.length > 0 && parsedStudentsList[0]?.suggestedGroup) {
												importTargetGroup = parsedStudentsList[0].suggestedGroup;
											}
										}
									} else {
										const msg = 'data' in result ? result.data?.message : null;
										toast.error(msg || 'Ошибка при распознавании текста');
									}
									await update({ reset: false });
								};
							}}
							class="space-y-3"
						>
							<input type="hidden" name="customYear" value={customYearInput} />
							<textarea
								name="manualText"
								rows="4"
								placeholder="1. Иванов Иван Иванович 4,2&#10;2. Петров Петр Петрович 3,8"
								class="w-full rounded-xl border border-gray-200 bg-gray-50 p-3 font-mono text-xs transition-all focus:border-blue-50 focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
							></textarea>
							<div class="flex justify-end">
								<button
									type="submit"
									disabled={isParsing}
									class="flex items-center gap-2 rounded-xl bg-gray-100 px-6 py-2 text-xs font-bold tracking-widest text-gray-700 uppercase transition-all hover:bg-gray-200 active:scale-95"
								>
									{#if isParsing}
										<div
											class="h-3.5 w-3.5 animate-spin rounded-full border-2 border-gray-400 border-t-gray-800"
										></div>
									{/if}
									Распознать из текста
								</button>
							</div>
						</form>
					</div>
				{:else}
					<!-- Stage 2: Parsed List Review & Import Targeting -->
					<div class="space-y-4">
						<div
							class="flex flex-col items-start justify-between gap-3 rounded-xl border border-emerald-100 bg-emerald-50 p-4 sm:flex-row sm:items-center"
						>
							<div class="flex items-center gap-3">
								<div
									class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white"
								>
									<Check class="h-4 w-4" />
								</div>
								<div>
									<p class="text-xs font-bold tracking-wide text-emerald-800 uppercase">
										Документ успешно распознан
									</p>
									<p class="text-xs text-emerald-600">
										Найдено корректных записей: <span class="font-black text-emerald-900"
											>{parsedStudentsList.length}</span
										> (показаны первые 150 для быстродействия)
									</p>
								</div>
							</div>
							<button
								onclick={() => (parsedStudentsList = [])}
								class="shrink-0 text-xs font-bold text-emerald-700 underline underline-offset-2 hover:text-emerald-900"
							>
								Выбрать другой файл
							</button>
						</div>

						<!-- Import config settings -->
						<div class="space-y-4 rounded-xl border border-gray-200 bg-gray-50 p-4">
							<div>
								<h3 class="text-xs font-black tracking-widest text-gray-700 uppercase">
									Стратегия распределения по группам
								</h3>
								<p class="text-[10px] text-gray-500">
									В документе присутствуют разные специальности. Выберите, как зачислить
									абитуриентов:
								</p>
							</div>

							<div class="grid grid-cols-1 gap-3 pt-1 md:grid-cols-3">
								<label
									class="flex cursor-pointer flex-col justify-between rounded-xl border bg-white p-3 transition-all {importEnrollMode ===
									'no_group'
										? 'border-blue-600 bg-blue-50/20 ring-2 ring-blue-600/10'
										: 'border-gray-200 hover:border-gray-300'}"
								>
									<div class="flex items-center gap-2">
										<input
											type="radio"
											name="mode_ui"
											bind:group={importEnrollMode}
											value="no_group"
											class="text-blue-600 focus:ring-blue-500"
										/>
										<span class="block text-xs font-bold text-gray-900">Без привязки к группе</span>
									</div>
									<p class="mt-1 pl-5 text-[10px] text-gray-500">
										Зачислить в общий поток (статус «Без группы»), чтобы распределить вручную позже.
									</p>
								</label>

								<label
									class="flex cursor-pointer flex-col justify-between rounded-xl border bg-white p-3 transition-all {importEnrollMode ===
									'auto_specialty'
										? 'border-blue-600 bg-blue-50/20 ring-2 ring-blue-600/10'
										: 'border-gray-200 hover:border-gray-300'}"
								>
									<div class="flex items-center gap-2">
										<input
											type="radio"
											name="mode_ui"
											bind:group={importEnrollMode}
											value="auto_specialty"
											class="text-blue-600 focus:ring-blue-500"
										/>
										<span class="block text-xs font-bold text-gray-900">Авто-специальности</span>
									</div>
									<p class="mt-1 pl-5 text-[10px] text-gray-500">
										Создать отдельные группы под каждый блок из приказа (ССиС-101, ИСП-101 и т.д.).
									</p>
								</label>

								<label
									class="flex cursor-pointer flex-col justify-between rounded-xl border bg-white p-3 transition-all {importEnrollMode ===
									'single_group'
										? 'border-blue-600 bg-blue-50/20 ring-2 ring-blue-600/10'
										: 'border-gray-200 hover:border-gray-300'}"
								>
									<div class="flex items-center gap-2">
										<input
											type="radio"
											name="mode_ui"
											bind:group={importEnrollMode}
											value="single_group"
											class="text-blue-600 focus:ring-blue-500"
										/>
										<span class="block text-xs font-bold text-gray-900">В одну группу</span>
									</div>
									<p class="mt-1 pl-5 text-[10px] text-gray-500">
										Принудительно зачислить весь список в одну конкретную группу.
									</p>
								</label>
							</div>

							{#if importEnrollMode === 'single_group'}
								<div
									transition:slide
									class="grid grid-cols-1 gap-4 border-t border-gray-200 pt-2 sm:grid-cols-2"
								>
									<div class="space-y-1.5">
										<label
											for="importGroup"
											class="ml-1 block text-[10px] font-black tracking-wider text-gray-500 uppercase"
											>Целевая академическая группа</label
										>
										<input
											id="importGroup"
											type="text"
											bind:value={importTargetGroup}
											placeholder="Напр: ИСП-101"
											class="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-xs font-bold transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
										/>
									</div>
								</div>
							{/if}

							{#if importEnrollMode !== 'no_group'}
								<div transition:slide class="flex items-center border-t border-gray-200 pt-2">
									<label class="flex cursor-pointer items-center gap-2.5 select-none">
										<input
											type="checkbox"
											bind:checked={createGroupAutomatically}
											class="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
										/>
										<div>
											<span class="block text-xs font-bold text-gray-800"
												>Автоматически создавать группы в справочнике</span
											>
											<span class="block text-[10px] text-gray-500"
												>Если они ещё не заведены в системе (курс 1)</span
											>
										</div>
									</label>
								</div>
							{/if}
						</div>

						<!-- Dynamic scrolling records grid preview with Client Pagination -->
						<div class="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
							<div
								class="flex items-center justify-between border-b border-gray-200 bg-gray-100 px-4 py-2 text-[10px] font-black tracking-widest text-gray-500 uppercase"
							>
								<span>Список к зачислению (Всего: {parsedStudentsList.length})</span>
								<span class="rounded bg-blue-50 px-2 py-0.5 font-mono text-blue-600"
									>Страница {previewCurrentPage} из {Math.ceil(
										parsedStudentsList.length / previewPageSize
									) || 1}</span
								>
							</div>
							<div
								class="grid grid-cols-12 border-b border-gray-200 bg-gray-50 px-4 py-1.5 text-[10px] font-bold text-gray-400"
							>
								<div class="col-span-1 text-center">№</div>
								<div class="col-span-5">ФИО Абитуриента</div>
								<div class="col-span-4">Извлеченный блок специальности</div>
								<div class="col-span-2 text-center">Целевая группа</div>
							</div>
							<div class="min-h-[12rem] divide-y divide-gray-100 bg-white">
								{#each paginatedPreviewList as studentItem, idx (idx)}
									<div
										class="grid grid-cols-12 items-center px-4 py-2 text-xs transition-colors hover:bg-gray-50"
									>
										<div class="col-span-1 text-center font-mono font-bold text-gray-400">
											{(previewCurrentPage - 1) * previewPageSize + idx + 1}
										</div>
										<div
											class="col-span-5 truncate pr-2 font-bold text-gray-900"
											title={studentItem.name}
										>
											{studentItem.name}
											<span class="block font-mono text-[9px] font-normal text-gray-400"
												>Балл: {studentItem.gpa.toFixed(2)}</span
											>
										</div>
										<div
											class="col-span-4 truncate pr-2 text-[10px] leading-tight text-gray-500"
											title={studentItem.specialty}
										>
											{studentItem.specialty}
										</div>
										<div class="col-span-2 text-center font-mono text-[10px] font-bold">
											{#if importEnrollMode === 'no_group'}
												<span class="rounded bg-gray-100 px-2 py-0.5 text-gray-600">Без группы</span
												>
											{:else if importEnrollMode === 'single_group'}
												<span class="block truncate rounded bg-blue-50 px-2 py-0.5 text-blue-700"
													>{importTargetGroup}</span
												>
											{:else}
												<span
													class="block truncate rounded bg-indigo-50 px-2 py-0.5 text-indigo-700"
													title={studentItem.suggestedGroup}>{studentItem.suggestedGroup}</span
												>
											{/if}
										</div>
									</div>
								{/each}
							</div>

							<!-- Sleek inline pagination footer -->
							<div
								class="flex items-center justify-between border-t border-gray-200 bg-gray-50 p-3"
							>
								<button
									type="button"
									disabled={previewCurrentPage <= 1}
									onclick={() => previewCurrentPage--}
									class="flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-3 py-1 text-xs font-bold text-gray-700 transition-all hover:bg-gray-100 active:scale-95 disabled:opacity-40"
								>
									<ChevronLeft class="h-3.5 w-3.5" />
									Назад
								</button>
								<div class="flex max-w-[50%] items-center gap-1 overflow-x-auto sm:max-w-none">
									{#each visiblePages as pageNum (pageNum)}
										<button
											type="button"
											onclick={() => (previewCurrentPage = pageNum)}
											class="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold transition-all {previewCurrentPage ===
											pageNum
												? 'bg-blue-600 text-white shadow-sm'
												: 'text-gray-600 hover:bg-gray-200'}"
										>
											{pageNum}
										</button>
									{/each}
								</div>
								<button
									type="button"
									disabled={previewCurrentPage >=
										Math.ceil(parsedStudentsList.length / previewPageSize)}
									onclick={() => previewCurrentPage++}
									class="flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-3 py-1 text-xs font-bold text-gray-700 transition-all hover:bg-gray-100 active:scale-95 disabled:opacity-40"
								>
									Вперед
									<ChevronRight class="h-3.5 w-3.5" />
								</button>
							</div>
						</div>

						<!-- Confirmation submission action -->
						<form
							method="POST"
							action="?/confirmImport"
							use:enhance={({ formData }) => {
								formData.set('students', JSON.stringify(parsedStudentsList));
								const toastId = toast.loading('Идет пакетное зачисление абитуриентов в базу...');
								return async ({ result }) => {
									toast.dismiss(toastId);
									if (result.type === 'success') {
										toast.success(
											`Успешно зачислено студентов: ${(result as { data?: { importedCount?: number } }).data?.importedCount}`
										);
										isImportModalOpen = false;
										parsedStudentsList = [];
										await invalidateAll();
									} else {
										const msg =
											'data' in result
												? (result as { data?: { message?: string } }).data?.message
												: null;
										toast.error(msg || 'Ошибка при импорте студентов');
									}
								};
							}}
							class="flex justify-end gap-3 pt-4"
						>
							<input type="hidden" name="targetGroup" value={importTargetGroup} />
							<input
								type="hidden"
								name="createGroup"
								value={createGroupAutomatically ? 'true' : 'false'}
							/>
							<input type="hidden" name="enrollMode" value={importEnrollMode} />

							<button
								type="button"
								onclick={() => {
									parsedStudentsList = [];
									isImportModalOpen = false;
								}}
								class="rounded-xl bg-gray-100 px-6 py-2.5 text-xs font-bold text-gray-500 transition-colors hover:bg-gray-200"
							>
								Отмена
							</button>
							<button
								type="submit"
								class="flex items-center gap-2 rounded-xl bg-emerald-600 px-8 py-2.5 text-xs font-black tracking-widest text-white uppercase shadow-xl shadow-emerald-100 transition-all hover:bg-emerald-700 active:scale-95"
							>
								<Check class="h-4 w-4" />
								{#if importEnrollMode === 'no_group'}
									Зачислить {parsedStudentsList.length} чел. (без группы)
								{:else if importEnrollMode === 'single_group'}
									Зачислить в «{importTargetGroup}»
								{:else}
									Зачислить с авто-группами
								{/if}
							</button>
						</form>
					</div>
				{/if}
			</div>
		</div>
	</div>
{/if}
