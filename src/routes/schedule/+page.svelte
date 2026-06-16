<script lang="ts">
	import { Clock, MapPin, User, Plus, Edit, Trash2, X } from 'lucide-svelte';
	import { fade, fly } from 'svelte/transition';
	import { page } from '$app/state';
	import { goto, invalidateAll } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { enhance } from '$app/forms';
	import { toast } from 'svelte-sonner';

	interface ScheduleItem {
		id: string;
		time: string;
		type: string;
		subject: string;
		teacher: string;
		room: string;
		day: string;
	}

	let { data } = $props();

	const days = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'];
	let selectedDay = $state('Понедельник');
	let isModalOpen = $state(false);
	let editingItem = $state<ScheduleItem | null>(null);

	const isAdmin = $derived(page.data.user?.role === 'admin');

	const filteredSchedule = $derived(data.schedule.filter((s) => s.day === selectedDay));

	function handleGroupChange(event: Event) {
		const group = (event.target as HTMLSelectElement).value;
		const url = new URL(page.url);
		url.searchParams.set('group', group);
		goto(resolve(url.pathname + url.search), { replaceState: true });
	}

	function openAddModal() {
		editingItem = null;
		isModalOpen = true;
	}

	function openEditModal(item: ScheduleItem) {
		editingItem = item;
		isModalOpen = true;
	}
</script>

<div class="mx-auto flex h-[calc(100vh-4rem)] max-w-7xl flex-col space-y-6 p-6">
	<div class="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
		<div>
			<h1 class="text-2xl font-black tracking-tight text-slate-900 uppercase">
				Расписание занятий
			</h1>
			<p class="mt-1 text-sm font-medium text-slate-500 italic">
				Академический календарь и планирование аудиторий
			</p>
		</div>
		<div class="flex w-full gap-2 sm:w-auto">
			<div
				class="flex flex-1 items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-2 shadow-sm sm:flex-none"
			>
				<span class="text-[10px] font-black tracking-widest text-slate-400 uppercase">Группа:</span>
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
			{#if isAdmin}
				<button
					onclick={openAddModal}
					class="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-black tracking-widest text-white uppercase shadow-lg shadow-blue-100 transition-all hover:bg-blue-700 active:scale-95"
				>
					<Plus class="h-4 w-4" />
					Добавить
				</button>
			{/if}
		</div>
	</div>

	<div class="no-scrollbar flex gap-1.5 overflow-x-auto rounded-2xl bg-slate-100 p-1 shadow-inner">
		{#each days as day (day)}
			<button
				onclick={() => (selectedDay = day)}
				class="min-w-[120px] flex-1 rounded-xl px-4 py-3 text-xs font-black tracking-widest uppercase transition-all
          {selectedDay === day
					? 'scale-[1.02] bg-white text-blue-600 shadow-sm'
					: 'text-slate-500 hover:bg-white/50 hover:text-slate-700'}"
			>
				{day}
			</button>
		{/each}
	</div>

	<div class="custom-scrollbar flex-1 overflow-auto">
		<div class="grid grid-cols-1 gap-6 pb-6 md:grid-cols-2 xl:grid-cols-3">
			{#each filteredSchedule as item, index (item.id)}
				<div
					in:fly={{ y: 20, delay: index * 50 }}
					class="group flex flex-col rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:shadow-xl"
				>
					<div class="flex-1 space-y-4 p-5">
						<div class="flex items-start justify-between">
							<div class="flex items-center gap-3">
								<div
									class="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-black tracking-tighter text-blue-700"
								>
									{item.time}
								</div>
								<span
									class="rounded-md px-2 py-1 text-[10px] font-black tracking-widest uppercase {item.type ===
									'Лекция'
										? 'border border-emerald-100 bg-emerald-50 text-emerald-600'
										: 'border border-amber-100 bg-amber-50 text-amber-600'}"
								>
									{item.type}
								</span>
							</div>
							{#if isAdmin}
								<div class="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
									<button
										onclick={() => openEditModal(item)}
										class="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-blue-50 hover:text-blue-600"
									>
										<Edit class="h-4 w-4" />
									</button>
									<form
										method="POST"
										action="?/delete"
										use:enhance={() => {
											return async ({ result }) => {
												if (result.type === 'success') {
													toast.success('Занятие удалено');
													await invalidateAll();
												}
											};
										}}
									>
										<input type="hidden" name="id" value={item.id} />
										<button
											type="submit"
											class="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
										>
											<Trash2 class="h-4 w-4" />
										</button>
									</form>
								</div>
							{/if}
						</div>

						<div class="space-y-1">
							<h3
								class="line-clamp-2 text-lg leading-tight font-black tracking-tight text-slate-900 uppercase"
							>
								{item.subject}
							</h3>
							<div class="flex items-center gap-2 text-slate-400">
								<User class="h-3.5 w-3.5" />
								<span class="text-sm font-bold text-slate-600">{item.teacher}</span>
							</div>
						</div>
					</div>

					<div
						class="flex items-center justify-between rounded-b-2xl border-t border-slate-100 bg-slate-50 px-5 py-4"
					>
						<div class="flex items-center gap-2 text-slate-500">
							<MapPin class="h-4 w-4" />
							<span class="text-sm font-black tracking-widest uppercase">{item.room}</span>
						</div>
						<button
							class="text-[10px] font-black tracking-widest text-blue-600 uppercase hover:text-blue-700"
							>Материалы</button
						>
					</div>
				</div>
			{:else}
				<div
					class="col-span-full py-20 text-center flex flex-col items-center gap-4 bg-slate-50/50 rounded-3xl border-2 border-dashed border-slate-200"
				>
					<div
						class="w-20 h-20 bg-white text-slate-200 rounded-full flex items-center justify-center shadow-sm"
					>
						<Clock class="w-10 h-10" />
					</div>
					<p class="text-slate-900 font-bold text-lg uppercase tracking-tight">
						Занятий не запланировано
					</p>
				</div>
			{/each}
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
				<h2 class="text-lg font-bold tracking-tight text-gray-900 uppercase">
					{editingItem ? 'Редактировать занятие' : 'Добавить занятие'}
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
				action={editingItem ? '?/update' : '?/add'}
				use:enhance={() => {
					return async ({ result }) => {
						if (result.type === 'success') {
							isModalOpen = false;
							toast.success(editingItem ? 'Расписание обновлено' : 'Занятие добавлено');
							await invalidateAll();
						}
					};
				}}
				class="space-y-5 p-6"
			>
				{#if editingItem}
					<input type="hidden" name="id" value={editingItem.id} />
				{/if}
				<input type="hidden" name="group" value={data.selectedGroup} />
				<input type="hidden" name="day" value={selectedDay} />

				<div class="space-y-1.5">
					<label
						for="subject"
						class="ml-1 block text-[10px] font-black tracking-widest text-slate-400 uppercase"
						>Предмет</label
					>
					<input
						id="subject"
						required
						name="subject"
						type="text"
						value={editingItem?.subject || ''}
						class="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 font-bold transition-all outline-none focus:border-transparent focus:ring-2 focus:ring-blue-500"
					/>
				</div>

				<div class="grid grid-cols-2 gap-4">
					<div class="space-y-1.5">
						<label
							for="teacher"
							class="ml-1 block text-[10px] font-black tracking-widest text-slate-400 uppercase"
							>Преподаватель</label
						>
						<select
							id="teacher"
							name="teacher"
							class="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 font-bold transition-all outline-none focus:border-transparent focus:ring-2 focus:ring-blue-500"
						>
							{#each data.teachers as teacher (teacher.id)}
								<option value={teacher.name} selected={editingItem?.teacher === teacher.name}
									>{teacher.name}</option
								>
							{/each}
						</select>
					</div>
					<div class="space-y-1.5">
						<label
							for="type"
							class="ml-1 block text-[10px] font-black tracking-widest text-slate-400 uppercase"
							>Тип занятия</label
						>
						<select
							id="type"
							name="type"
							class="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 font-bold transition-all outline-none focus:border-transparent focus:ring-2 focus:ring-blue-500"
						>
							<option value="Лекция" selected={editingItem?.type === 'Лекция'}>Лекция</option>
							<option value="Практика" selected={editingItem?.type === 'Практика'}>Практика</option>
							<option value="Лаб. работа" selected={editingItem?.type === 'Лаб. работа'}
								>Лаб. работа</option
							>
						</select>
					</div>
				</div>

				<div class="grid grid-cols-2 gap-4">
					<div class="space-y-1.5">
						<label
							for="time"
							class="ml-1 block text-[10px] font-black tracking-widest text-slate-400 uppercase"
							>Время</label
						>
						<input
							id="time"
							required
							name="time"
							type="text"
							value={editingItem?.time || '08:30 — 10:00'}
							class="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 font-bold transition-all outline-none focus:border-transparent focus:ring-2 focus:ring-blue-500"
						/>
					</div>
					<div class="space-y-1.5">
						<label
							for="room"
							class="ml-1 block text-[10px] font-black tracking-widest text-slate-400 uppercase"
							>Аудитория</label
						>
						<input
							id="room"
							required
							name="room"
							type="text"
							value={editingItem?.room || ''}
							class="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 font-bold transition-all outline-none focus:border-transparent focus:ring-2 focus:ring-blue-500"
							placeholder="А-302"
						/>
					</div>
				</div>

				<div class="flex justify-end gap-3 border-t border-gray-100 pt-6">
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
						{editingItem ? 'Сохранить' : 'Добавить'}
					</button>
				</div>
			</form>
		</div>
	</div>
{/if}
