<script lang="ts">
	import { Search, Plus, Mail, Phone, BookOpen, X, Edit, Trash2 } from 'lucide-svelte';
	import { fade, scale, fly } from 'svelte/transition';
	import { enhance } from '$app/forms';
	import { toast } from 'svelte-sonner';
	import { page } from '$app/state';
	import { goto, invalidateAll } from '$app/navigation';
	import { resolve } from '$app/paths';

	interface Teacher {
		id: string;
		name: string;
		degree: string;
		department: string;
		email: string;
		phone: string;
		subjects: string[];
	}

	let { data } = $props();

	let isModalOpen = $state(false);
	let editingTeacher = $state<Teacher | null>(null);
	let searchTerm = $state(page.url.searchParams.get('search') || '');

	function handleSearch() {
		const url = new URL(page.url);
		if (searchTerm) {
			url.searchParams.set('search', searchTerm);
		} else {
			url.searchParams.delete('search');
		}
		goto(resolve(url.pathname + url.search), { replaceState: true, keepFocus: true });
	}

	function openAddModal() {
		editingTeacher = null;
		isModalOpen = true;
	}

	function openEditModal(teacher: Teacher) {
		editingTeacher = teacher;
		isModalOpen = true;
	}

	$effect(() => {
		const debounce = setTimeout(() => {
			handleSearch();
		}, 300);
		return () => clearTimeout(debounce);
	});
</script>

<div class="mx-auto max-w-7xl space-y-6 p-6">
	<div class="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
		<div>
			<h1 class="text-2xl font-bold text-gray-900">Преподаватели</h1>
			<p class="mt-1 text-sm text-gray-500">Профессорско-преподавательский состав</p>
		</div>
		<div class="flex w-full gap-3 sm:w-auto">
			<div class="relative flex-1 sm:w-64">
				<Search class="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-400" />
				<input
					type="text"
					placeholder="Поиск преподавателя..."
					bind:value={searchTerm}
					class="w-full rounded-lg border border-gray-300 bg-white py-2 pr-4 pl-9 text-sm transition-all focus:border-transparent focus:ring-2 focus:ring-blue-500 focus:outline-none"
				/>
			</div>
			<button
				onclick={openAddModal}
				class="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium whitespace-nowrap text-white shadow-sm transition-colors hover:bg-blue-700"
			>
				<Plus class="h-4 w-4" />
				<span class="hidden sm:inline">Добавить</span>
			</button>
		</div>
	</div>

	<div class="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
		{#each data.teachers as teacher, i (teacher.id)}
			<div
				in:scale={{ duration: 300, delay: i * 50, start: 0.95 }}
				class="group flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition-all hover:shadow-md"
			>
				<div class="relative flex flex-col items-center border-b border-gray-100 p-6 text-center">
					<div
						class="absolute top-2 right-2 flex gap-1 opacity-0 transition-opacity group-hover:opacity-100"
					>
						<button
							onclick={() => openEditModal(teacher)}
							class="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-blue-50 hover:text-blue-600"
						>
							<Edit class="h-4 w-4" />
						</button>
						<form
							method="POST"
							action="?/delete"
							use:enhance={() => {
								return async ({ result }) => {
									if (result.type === 'success') {
										toast.success('Преподаватель удален');
										await invalidateAll();
									}
								};
							}}
						>
							<input type="hidden" name="id" value={teacher.id} />
							<button
								type="submit"
								class="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-600"
							>
								<Trash2 class="h-4 w-4" />
							</button>
						</form>
					</div>

					<div
						class="mb-4 flex h-24 w-24 items-center justify-center rounded-full border-4 border-white bg-blue-100 text-2xl font-bold text-blue-700 shadow-sm"
					>
						{teacher.name
							.split(' ')
							.map((n: string) => n[0])
							.join('')
							.substring(0, 2)}
					</div>
					<h3 class="mb-1 text-lg leading-tight font-bold text-gray-900">{teacher.name}</h3>
					<p class="mb-2 text-sm font-medium text-blue-600">{teacher.degree}</p>
					<span
						class="inline-block rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600"
					>
						{teacher.department}
					</span>
				</div>

				<div class="flex-1 space-y-4 bg-gray-50/50 p-5">
					<div class="space-y-2">
						<div class="flex items-center gap-3 text-sm">
							<Mail class="h-4 w-4 shrink-0 text-gray-400" />
							<a href="mailto:{teacher.email}" class="truncate text-gray-600 hover:text-blue-600"
								>{teacher.email}</a
							>
						</div>
						<div class="flex items-center gap-3 text-sm">
							<Phone class="h-4 w-4 shrink-0 text-gray-400" />
							<span class="text-gray-600">{teacher.phone}</span>
						</div>
					</div>

					<div class="border-t border-gray-200 pt-4">
						<div class="flex items-start gap-3 text-sm">
							<BookOpen class="mt-0.5 h-4 w-4 shrink-0 text-gray-400" />
							<div class="flex flex-wrap gap-1.5">
								{#each teacher.subjects as subject (subject)}
									<span
										class="rounded border border-gray-200 bg-white px-2 py-0.5 text-xs text-gray-600"
										>{subject}</span
									>
								{/each}
							</div>
						</div>
					</div>
				</div>
			</div>
		{/each}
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
					{editingTeacher ? 'Редактирование преподавателя' : 'Добавление преподавателя'}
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
				action={editingTeacher ? '?/update' : '?/add'}
				use:enhance={() => {
					return async ({ result }) => {
						if (result.type === 'success') {
							isModalOpen = false;
							toast.success(editingTeacher ? 'Данные обновлены' : 'Преподаватель добавлен');
							await invalidateAll();
						}
					};
				}}
				class="space-y-5 p-6"
			>
				{#if editingTeacher}
					<input type="hidden" name="id" value={editingTeacher.id} />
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
						value={editingTeacher?.name || ''}
						class="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 transition-all outline-none focus:border-transparent focus:ring-2 focus:ring-blue-500"
						placeholder="Петров Александр Владимирович"
					/>
				</div>

				<div class="grid grid-cols-2 gap-4">
					<div class="space-y-1.5">
						<label for="department" class="ml-1 block text-sm font-semibold text-gray-700"
							>Кафедра</label
						>
						<input
							id="department"
							required
							name="department"
							type="text"
							value={editingTeacher?.department || ''}
							class="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 transition-all outline-none focus:border-transparent focus:ring-2 focus:ring-blue-500"
							placeholder="ИТ"
						/>
					</div>
					<div class="space-y-1.5">
						<label for="degree" class="ml-1 block text-sm font-semibold text-gray-700"
							>Ученая степень</label
						>
						<input
							id="degree"
							required
							name="degree"
							type="text"
							value={editingTeacher?.degree || ''}
							class="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 transition-all outline-none focus:border-transparent focus:ring-2 focus:ring-blue-500"
							placeholder="К.т.н., доцент"
						/>
					</div>
				</div>

				<div class="grid grid-cols-2 gap-4">
					<div class="space-y-1.5">
						<label for="email" class="ml-1 block text-sm font-semibold text-gray-700">Email</label>
						<input
							id="email"
							name="email"
							type="email"
							value={editingTeacher?.email || ''}
							class="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 transition-all outline-none focus:border-transparent focus:ring-2 focus:ring-blue-500"
							placeholder="petrov@edu.ru"
						/>
					</div>
					<div class="space-y-1.5">
						<label for="phone" class="ml-1 block text-sm font-semibold text-gray-700">Телефон</label
						>
						<input
							id="phone"
							name="phone"
							type="tel"
							value={editingTeacher?.phone || ''}
							class="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 transition-all outline-none focus:border-transparent focus:ring-2 focus:ring-blue-500"
							placeholder="+7 (999) 000-00-00"
						/>
					</div>
				</div>

				<div class="space-y-1.5">
					<label for="subjects" class="ml-1 block text-sm font-semibold text-gray-700"
						>Предметы (через запятую)</label
					>
					<textarea
						id="subjects"
						name="subjects"
						rows="2"
						class="w-full resize-none rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 transition-all outline-none focus:border-transparent focus:ring-2 focus:ring-blue-500"
						placeholder="Базы данных, Программирование"
						>{editingTeacher?.subjects?.join(', ') || ''}</textarea
					>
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
						{editingTeacher ? 'Обновить данные' : 'Добавить'}
					</button>
				</div>
			</form>
		</div>
	</div>
{/if}
