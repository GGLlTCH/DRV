<script lang="ts">
	import {
		Users,
		BookOpen,
		User,
		Plus,
		Search,
		Edit,
		Trash2,
		X,
		ChevronRight
	} from 'lucide-svelte';
	import { fly, fade } from 'svelte/transition';
	import { enhance } from '$app/forms';
	import { invalidateAll } from '$app/navigation';
	import { toast } from 'svelte-sonner';
	import { resolve } from '$app/paths';

	interface Group {
		id: string;
		name: string;
		course: number;
		specialty: string;
		curator: string;
		studentsCount: number;
	}

	let { data } = $props();

	let isModalOpen = $state(false);
	let editingGroup = $state<Group | null>(null);
	let searchTerm = $state('');

	const filteredGroups = $derived(
		data.groups.filter(
			(g) =>
				g.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
				g.specialty.toLowerCase().includes(searchTerm.toLowerCase()) ||
				g.curator.toLowerCase().includes(searchTerm.toLowerCase())
		)
	);

	function openEditModal(group: Group) {
		editingGroup = group;
		isModalOpen = true;
	}

	function openAddModal() {
		editingGroup = null;
		isModalOpen = true;
	}
</script>

<div class="mx-auto max-w-7xl space-y-6 p-6">
	<div class="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
		<div>
			<h1 class="text-2xl font-bold text-gray-900">Академические группы</h1>
			<p class="mt-1 text-sm text-gray-500">Управление учебными группами факультета</p>
		</div>
		<div class="flex w-full gap-3 sm:w-auto">
			<div class="relative flex-1 sm:w-64">
				<Search class="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-400" />
				<input
					type="text"
					placeholder="Поиск группы..."
					bind:value={searchTerm}
					class="w-full rounded-lg border border-gray-300 bg-white py-2 pr-4 pl-9 text-sm shadow-sm transition-all focus:border-transparent focus:ring-2 focus:ring-blue-500 focus:outline-none"
				/>
			</div>
			<button
				onclick={openAddModal}
				class="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium whitespace-nowrap text-white shadow-md transition-colors hover:bg-blue-700 active:scale-95"
			>
				<Plus class="h-4 w-4" />
				<span class="hidden sm:inline">Создать группу</span>
			</button>
		</div>
	</div>

	<div class="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
		{#each filteredGroups as group, i (group.id)}
			<div
				in:fly={{ y: 20, delay: i * 50 }}
				class="group/card relative flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition-all duration-300 hover:shadow-xl"
			>
				<div class="h-1.5 w-full bg-blue-500"></div>
				<div class="flex-1 p-6">
					<div class="mb-6 flex items-start justify-between">
						<div>
							<h3
								class="text-xl font-black tracking-tight text-slate-900 transition-colors group-hover/card:text-blue-600"
							>
								{group.name}
							</h3>
							<div class="mt-2 flex gap-2">
								<span
									class="rounded-md bg-blue-50 px-2 py-0.5 text-[10px] font-bold tracking-wider text-blue-700 uppercase"
								>
									{group.course} курс
								</span>
								<span
									class="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold tracking-wider text-slate-600 uppercase"
								>
									ID: {group.id.slice(0, 4)}
								</span>
							</div>
						</div>
						<div
							class="absolute top-4 right-4 flex flex-col gap-2 rounded-xl border border-slate-100 bg-white/80 p-1 opacity-0 shadow-lg backdrop-blur-sm transition-opacity group-hover/card:opacity-100"
						>
							<button
								onclick={() => openEditModal(group)}
								class="rounded-lg p-2 text-slate-400 transition-all hover:bg-blue-50 hover:text-blue-600"
							>
								<Edit class="h-4 w-4" />
							</button>
							<form
								method="POST"
								action="?/delete"
								use:enhance={() => {
									return async ({ result }) => {
										if (result.type === 'success') {
											toast.success('Группа удалена');
											await invalidateAll();
										}
									};
								}}
							>
								<input type="hidden" name="id" value={group.id} />
								<button
									type="submit"
									class="rounded-lg p-2 text-slate-400 transition-all hover:bg-rose-50 hover:text-rose-600"
								>
									<Trash2 class="h-4 w-4" />
								</button>
							</form>
						</div>
					</div>

					<div class="space-y-4">
						<div class="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3">
							<BookOpen class="mt-0.5 h-4 w-4 shrink-0 text-blue-500" />
							<div class="space-y-0.5">
								<span class="block text-[10px] font-bold tracking-widest text-slate-400 uppercase"
									>Специальность</span
								>
								<span class="text-sm leading-tight font-medium text-slate-700"
									>{group.specialty}</span
								>
							</div>
						</div>

						<div class="grid grid-cols-2 gap-3">
							<div
								class="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2"
							>
								<User class="h-4 w-4 shrink-0 text-slate-400" />
								<div class="min-w-0">
									<span class="block text-[9px] font-bold tracking-widest text-slate-400 uppercase"
										>Куратор</span
									>
									<span class="block truncate text-xs font-bold text-slate-700"
										>{group.curator}</span
									>
								</div>
							</div>
							<div
								class="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2"
							>
								<Users class="h-4 w-4 shrink-0 text-slate-400" />
								<div class="min-w-0">
									<span class="block text-[9px] font-bold tracking-widest text-slate-400 uppercase"
										>Студентов</span
									>
									<span class="block truncate text-xs font-bold text-slate-700"
										>{group.studentsCount} чел.</span
									>
								</div>
							</div>
						</div>
					</div>
				</div>

				<a
					href={resolve(`/students?search=${encodeURIComponent(group.name)}`)}
					class="group/btn flex cursor-pointer items-center justify-between border-t border-slate-100 bg-slate-50 px-6 py-4 transition-colors hover:bg-blue-50"
				>
					<span
						class="text-xs font-bold tracking-widest text-slate-500 uppercase transition-colors group-hover/btn:text-blue-600"
						>Посмотреть список</span
					>
					<ChevronRight
						class="h-4 w-4 text-slate-300 transition-all group-hover/btn:translate-x-1 group-hover/btn:text-blue-500"
					/>
				</a>
			</div>
		{:else}
			<div class="col-span-full py-12 text-center text-slate-400">Группы не найдены</div>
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
			class="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-2xl"
		>
			<div
				class="flex items-center justify-between border-b border-slate-100 bg-slate-50/50 px-6 py-4"
			>
				<h2 class="text-lg font-black tracking-tight text-slate-900 uppercase">
					{editingGroup ? 'Редактирование группы' : 'Новая группа'}
				</h2>
				<button
					onclick={() => (isModalOpen = false)}
					class="rounded-full p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
				>
					<X class="h-5 w-5" />
				</button>
			</div>

			<form
				method="POST"
				action={editingGroup ? '?/update' : '?/add'}
				use:enhance={() => {
					return async ({ result }) => {
						if (result.type === 'success') {
							isModalOpen = false;
							toast.success(editingGroup ? 'Группа обновлена' : 'Группа создана');
							await invalidateAll();
						}
					};
				}}
				class="space-y-5 p-6"
			>
				{#if editingGroup}
					<input type="hidden" name="id" value={editingGroup.id} />
				{/if}

				<div class="grid grid-cols-2 gap-4">
					<div class="space-y-1.5">
						<label
							for="name"
							class="ml-1 block text-xs font-black tracking-widest text-slate-500 uppercase"
							>Шифр группы</label
						>
						<input
							id="name"
							required
							name="name"
							type="text"
							value={editingGroup?.name || ''}
							class="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 font-bold transition-all outline-none focus:border-transparent focus:ring-2 focus:ring-blue-500"
							placeholder="ИВТ-21"
						/>
					</div>
					<div class="space-y-1.5">
						<label
							for="course"
							class="ml-1 block text-xs font-black tracking-widest text-slate-500 uppercase"
							>Курс</label
						>
						<select
							id="course"
							name="course"
							class="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 font-bold transition-all outline-none focus:border-transparent focus:ring-2 focus:ring-blue-500"
						>
							{#each [1, 2, 3, 4, 5, 6] as c (c)}
								<option value={c} selected={editingGroup?.course === c}>{c} курс</option>
							{/each}
						</select>
					</div>
				</div>

				<div class="space-y-1.5">
					<label
						for="specialty"
						class="ml-1 block text-xs font-black tracking-widest text-slate-500 uppercase"
						>Специальность / Направление</label
					>
					<input
						id="specialty"
						required
						name="specialty"
						type="text"
						value={editingGroup?.specialty || ''}
						class="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 font-medium transition-all outline-none focus:border-transparent focus:ring-2 focus:ring-blue-500"
						placeholder="Информатика и вычислительная техника"
					/>
				</div>

				<div class="space-y-1.5">
					<label
						for="curator"
						class="ml-1 block text-xs font-black tracking-widest text-slate-500 uppercase"
						>ФИО Куратора</label
					>
					<input
						id="curator"
						required
						name="curator"
						type="text"
						value={editingGroup?.curator || ''}
						class="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 font-medium transition-all outline-none focus:border-transparent focus:ring-2 focus:ring-blue-500"
						placeholder="Петров Александр Сергеевич"
					/>
				</div>

				<div class="flex justify-end gap-3 border-t border-slate-100 pt-6">
					<button
						type="button"
						onclick={() => (isModalOpen = false)}
						class="rounded-xl bg-slate-100 px-6 py-2.5 text-sm font-black tracking-widest text-slate-400 uppercase transition-colors hover:bg-slate-200"
					>
						Отмена
					</button>
					<button
						type="submit"
						class="rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-black tracking-widest text-white uppercase shadow-lg shadow-blue-200 transition-all hover:bg-blue-700 active:scale-95"
					>
						{editingGroup ? 'Обновить' : 'Создать'}
					</button>
				</div>
			</form>
		</div>
	</div>
{/if}
