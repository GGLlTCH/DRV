<script lang="ts">
	import { UserPlus, Shield, Trash2, User, Key, AtSign, X } from 'lucide-svelte';
	import { enhance } from '$app/forms';
	import { invalidateAll } from '$app/navigation';
	import { toast } from 'svelte-sonner';
	import { fly, fade } from 'svelte/transition';

	let { data, form } = $props();
	let isModalOpen = $state(false);
</script>

<div class="mx-auto max-w-5xl space-y-6 p-6">
	<div class="flex items-center justify-between">
		<div>
			<h1 class="text-2xl font-bold text-gray-900">Управление пользователями</h1>
			<p class="mt-1 text-sm text-gray-500">Добавление и удаление пользователей системы</p>
		</div>
		<button
			onclick={() => (isModalOpen = true)}
			class="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-blue-700"
		>
			<UserPlus class="h-4 w-4" />
			Добавить пользователя
		</button>
	</div>

	<div class="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
		{#each data.users as user, i (user.id)}
			<div
				in:fly={{ y: 20, delay: i * 50 }}
				class="flex flex-col justify-between rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
			>
				<div class="flex items-start gap-4">
					<div
						class="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600"
					>
						<User class="h-6 w-6" />
					</div>
					<div class="min-w-0">
						<h3 class="truncate font-bold text-gray-900">{user.name}</h3>
						<p class="text-xs text-gray-500">@{user.username}</p>
						<div class="mt-2 flex items-center gap-1.5">
							<Shield class="h-3.5 w-3.5 text-blue-600" />
							<span class="text-xs font-semibold tracking-wider text-blue-600 uppercase"
								>{user.role}</span
							>
						</div>
					</div>
				</div>

				<div class="mt-6 flex justify-end border-t border-gray-100 pt-4">
					{#if user.username !== 'admin'}
						<form
							method="POST"
							action="?/delete"
							use:enhance={() => {
								return async ({ result }) => {
									if (result.type === 'success') {
										toast.success('Пользователь удален');
										await invalidateAll();
									}
								};
							}}
						>
							<input type="hidden" name="id" value={user.id} />
							<button
								type="submit"
								class="rounded-lg p-2 text-red-500 transition-colors hover:bg-red-50 hover:text-red-600"
								title="Удалить пользователя"
							>
								<Trash2 class="h-5 w-5" />
							</button>
						</form>
					{:else}
						<span class="text-[10px] font-medium text-gray-400 uppercase">Системный аккаунт</span>
					{/if}
				</div>
			</div>
		{/each}
	</div>
</div>

{#if isModalOpen}
	<div
		transition:fade={{ duration: 200 }}
		class="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
	>
		<div
			transition:fly={{ y: 20, duration: 300 }}
			class="w-full max-w-md overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xl"
		>
			<div
				class="flex items-center justify-between border-b border-gray-100 bg-gray-50/50 px-6 py-4"
			>
				<h2 class="text-lg font-bold text-gray-900">Новый пользователь</h2>
				<button onclick={() => (isModalOpen = false)} class="text-gray-400 hover:text-gray-600">
					<X class="h-5 w-5" />
				</button>
			</div>

			<form
				method="POST"
				action="?/register"
				use:enhance={() => {
					return async ({ result }) => {
						if (result.type === 'success') {
							isModalOpen = false;
							toast.success('Пользователь успешно зарегистрирован');
							await invalidateAll();
						}
					};
				}}
				class="space-y-4 p-6"
			>
				{#if form?.message}
					<div in:fade class="rounded-lg border border-red-100 bg-red-50 p-3 text-sm text-red-600">
						{form.message}
					</div>
				{/if}

				<div class="space-y-4">
					<div class="space-y-1.5">
						<label for="reg_name" class="ml-1 text-sm font-medium text-gray-700">ФИО</label>
						<div class="relative">
							<User class="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-400" />
							<input
								id="reg_name"
								required
								name="name"
								type="text"
								class="w-full rounded-xl border border-gray-200 bg-gray-50 py-2.5 pr-4 pl-9 transition-all outline-none focus:ring-2 focus:ring-blue-500"
								placeholder="Александр Петров"
							/>
						</div>
					</div>

					<div class="space-y-1.5">
						<label for="reg_username" class="ml-1 text-sm font-medium text-gray-700">Логин</label>
						<div class="relative">
							<AtSign class="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-400" />
							<input
								id="reg_username"
								required
								name="username"
								type="text"
								class="w-full rounded-xl border border-gray-200 bg-gray-50 py-2.5 pr-4 pl-9 transition-all outline-none focus:ring-2 focus:ring-blue-500"
								placeholder="petrov_a"
							/>
						</div>
					</div>

					<div class="space-y-1.5">
						<label for="reg_password" class="ml-1 text-sm font-medium text-gray-700">Пароль</label>
						<div class="relative">
							<Key class="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-400" />
							<input
								id="reg_password"
								required
								name="password"
								type="password"
								class="w-full rounded-xl border border-gray-200 bg-gray-50 py-2.5 pr-4 pl-9 transition-all outline-none focus:ring-2 focus:ring-blue-500"
								placeholder="••••••••"
							/>
						</div>
					</div>
				</div>

				<div class="flex gap-3 pt-4">
					<button
						type="button"
						onclick={() => (isModalOpen = false)}
						class="flex-1 rounded-xl bg-gray-100 px-4 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-200"
					>
						Отмена
					</button>
					<button
						type="submit"
						class="flex-1 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-md shadow-blue-200 transition-colors hover:bg-blue-700"
					>
						Создать
					</button>
				</div>
			</form>
		</div>
	</div>
{/if}
