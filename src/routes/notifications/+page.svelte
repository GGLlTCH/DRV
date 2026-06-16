<script lang="ts">
	import {
		Bell,
		Check,
		Trash2,
		Clock,
		Info,
		AlertTriangle,
		CheckCircle,
		Plus,
		X,
		Send
	} from 'lucide-svelte';
	import { fade, fly } from 'svelte/transition';
	import { enhance } from '$app/forms';
	import { invalidateAll } from '$app/navigation';
	import { toast } from 'svelte-sonner';

	let { data } = $props();

	let isSendModalOpen = $state(false);

	const typeStyles: Record<string, string> = {
		info: 'bg-blue-50 text-blue-600 border-blue-100',
		warning: 'bg-amber-50 text-amber-600 border-amber-100',
		success: 'bg-emerald-50 text-emerald-600 border-emerald-100'
	};

	const icons: Record<string, typeof Info> = {
		info: Info,
		warning: AlertTriangle,
		success: CheckCircle
	};
</script>

<div class="mx-auto max-w-4xl space-y-6 p-6">
	<div class="mb-2 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
		<div>
			<h1 class="text-2xl font-black tracking-tight text-slate-900 uppercase">Уведомления</h1>
			<p class="mt-1 text-sm font-medium text-slate-500 italic">
				Объявления, изменения в расписании и системные оповещения
			</p>
		</div>
		<div class="flex gap-2">
			{#if data.isAdmin}
				<button
					onclick={() => (isSendModalOpen = true)}
					class="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-black tracking-widest text-white uppercase shadow-lg shadow-blue-100 transition-all hover:bg-blue-700 active:scale-95"
				>
					<Plus class="h-4 w-4" />
					Создать
				</button>
			{/if}
			<form
				method="POST"
				action="?/markAllAsRead"
				use:enhance={() => {
					return async ({ result }) => {
						if (result.type === 'success') {
							toast.success('Все уведомления прочитаны');
							await invalidateAll();
						}
					};
				}}
			>
				<button
					type="submit"
					class="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-black tracking-widest text-slate-600 uppercase shadow-sm transition-all hover:bg-slate-50 active:scale-95"
				>
					<Check class="h-4 w-4" />
					Прочитать все
				</button>
			</form>
		</div>
	</div>

	<div class="space-y-4">
		{#each data.notifications as notification, i (notification.id)}
			{@const Icon = icons[notification.type] || Info}
			<div
				in:fly={{ y: 20, delay: i * 50 }}
				class="rounded-2xl border bg-white p-5 {notification.read
					? 'border-slate-100 opacity-75'
					: 'border-blue-100 shadow-md shadow-blue-500/5'} group relative transition-all"
			>
				<div class="flex items-start gap-4">
					<div class="rounded-xl p-3 {typeStyles[notification.type]} shrink-0">
						<Icon class="h-5 w-5" />
					</div>
					<div class="flex-1 space-y-1">
						<div class="flex items-start justify-between">
							<h3 class="text-base leading-tight font-bold text-slate-900">{notification.title}</h3>
							<span
								class="flex items-center gap-1.5 text-[10px] font-black tracking-widest text-slate-400 uppercase"
							>
								<Clock class="h-3 w-3" />
								{notification.time}
							</span>
						</div>
						<p class="text-sm leading-relaxed text-slate-600">{notification.message}</p>
					</div>
					{#if data.isAdmin}
						<form
							method="POST"
							action="?/delete"
							use:enhance={() => {
								return async ({ result }) => {
									if (result.type === 'success') {
										toast.success('Удалено');
										await invalidateAll();
									}
								};
							}}
						>
							<input type="hidden" name="id" value={notification.id} />
							<button
								type="submit"
								class="rounded-lg p-2 text-slate-300 opacity-0 transition-all group-hover:opacity-100 hover:bg-rose-50 hover:text-rose-500"
							>
								<Trash2 class="h-4 w-4" />
							</button>
						</form>
					{/if}
				</div>
				{#if !notification.read}
					<div
						class="absolute top-1/2 -left-1 h-8 w-1.5 -translate-y-1/2 rounded-full bg-blue-600 shadow-[0_0_12px_rgba(37,99,235,0.4)]"
					></div>
				{/if}
			</div>
		{:else}
			<div
				class="py-20 text-center flex flex-col items-center gap-4 bg-slate-50/50 rounded-3xl border-2 border-dashed border-slate-200"
			>
				<div
					class="w-20 h-20 bg-white text-slate-200 rounded-full flex items-center justify-center shadow-sm"
				>
					<Bell class="w-10 h-10" />
				</div>
				<p class="text-slate-900 font-bold text-lg uppercase tracking-tight">
					Уведомлений пока нет
				</p>
			</div>
		{/each}
	</div>
</div>

{#if isSendModalOpen}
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
					Отправить уведомление
				</h2>
				<button
					onclick={() => (isSendModalOpen = false)}
					class="rounded-full p-1 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
				>
					<X class="h-5 w-5" />
				</button>
			</div>

			<form
				method="POST"
				action="?/send"
				use:enhance={() => {
					return async ({ result }) => {
						if (result.type === 'success') {
							isSendModalOpen = false;
							toast.success('Уведомление разослано');
							await invalidateAll();
						}
					};
				}}
				class="space-y-5 p-6"
			>
				<div class="space-y-1.5">
					<label
						for="title"
						class="ml-1 block text-[10px] font-black tracking-widest text-slate-400 uppercase"
						>Заголовок</label
					>
					<input
						id="title"
						required
						name="title"
						type="text"
						class="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 font-bold transition-all outline-none focus:border-transparent focus:ring-2 focus:ring-blue-500"
						placeholder="Внимание: Перенос занятий"
					/>
				</div>

				<div class="space-y-1.5">
					<label
						for="message"
						class="ml-1 block text-[10px] font-black tracking-widest text-slate-400 uppercase"
						>Сообщение</label
					>
					<textarea
						id="message"
						required
						name="message"
						rows="3"
						class="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 font-medium transition-all outline-none focus:border-transparent focus:ring-2 focus:ring-blue-500"
						placeholder="Введите текст уведомления..."
					></textarea>
				</div>

				<div class="grid grid-cols-2 gap-4">
					<div class="space-y-1.5">
						<label
							for="type"
							class="ml-1 block text-[10px] font-black tracking-widest text-slate-400 uppercase"
							>Тип</label
						>
						<select
							id="type"
							name="type"
							class="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 font-bold transition-all outline-none focus:border-transparent focus:ring-2 focus:ring-blue-500"
						>
							<option value="info">Инфо</option>
							<option value="warning">Важное</option>
							<option value="success">Успех</option>
						</select>
					</div>
					<div class="space-y-1.5">
						<label
							for="recipient"
							class="ml-1 block text-[10px] font-black tracking-widest text-slate-400 uppercase"
							>Получатель</label
						>
						<select
							id="recipient"
							name="recipient"
							class="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 font-bold transition-all outline-none focus:border-transparent focus:ring-2 focus:ring-blue-500"
						>
							<option value="all">Все студенты</option>
							{#each data.groups as group (group.id)}
								<option value={group.name}>Группа {group.name}</option>
							{/each}
						</select>
					</div>
				</div>

				<div class="flex justify-end gap-3 border-t border-gray-100 pt-6">
					<button
						type="button"
						onclick={() => (isSendModalOpen = false)}
						class="rounded-xl bg-slate-100 px-6 py-2.5 text-sm font-black tracking-widest text-slate-400 uppercase transition-colors hover:bg-slate-200"
					>
						Отмена
					</button>
					<button
						type="submit"
						class="flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-black tracking-widest text-white uppercase shadow-lg shadow-blue-200 transition-all hover:bg-blue-700 active:scale-95"
					>
						<Send class="h-4 w-4" />
						Разослать
					</button>
				</div>
			</form>
		</div>
	</div>
{/if}
