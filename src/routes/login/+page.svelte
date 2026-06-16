<script lang="ts">
	import { GraduationCap, User, Lock, ArrowRight } from 'lucide-svelte';
	import { enhance } from '$app/forms';
	import { fade, fly } from 'svelte/transition';

	let { form } = $props();
	let loading = $state(false);
</script>

<div
	class="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-950 p-4"
>
	<!-- Background Decorations -->
	<div class="pointer-events-none absolute top-0 left-0 h-full w-full overflow-hidden">
		<div class="absolute -top-24 -left-24 h-96 w-96 rounded-full bg-blue-600/20 blur-3xl"></div>
		<div
			class="absolute -right-24 -bottom-24 h-96 w-96 rounded-full bg-purple-600/20 blur-3xl"
		></div>
	</div>

	<div in:fly={{ y: 20, duration: 800 }} class="relative z-10 w-full max-w-md">
		<div class="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl">
			<div class="flex flex-col items-center p-8 pb-0">
				<div
					class="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-600 shadow-lg shadow-blue-900/50"
				>
					<GraduationCap class="h-10 w-10 text-white" />
				</div>
				<h1 class="text-center text-2xl font-bold text-white">Система Деканат</h1>
				<p class="mt-2 text-center text-sm text-slate-400">
					Введите ваши данные для входа в панель управления
				</p>
			</div>

			<form
				method="POST"
				action="?/login"
				use:enhance={() => {
					loading = true;
					return async ({ update }) => {
						await update();
						loading = false;
					};
				}}
				class="space-y-6 p-8"
			>
				{#if form?.message}
					<div
						in:fade
						class="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-center text-sm text-red-400"
					>
						{form.message}
					</div>
				{/if}

				<div class="space-y-4">
					<div class="space-y-2">
						<label for="username" class="ml-1 text-sm font-medium text-slate-300">Логин</label>
						<div class="relative">
							<User class="absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2 text-slate-500" />
							<input
								id="username"
								name="username"
								type="text"
								required
								placeholder="admin"
								class="w-full rounded-xl border border-slate-700 bg-slate-800 py-3 pr-4 pl-10 text-white transition-all placeholder:text-slate-600 focus:border-transparent focus:ring-2 focus:ring-blue-600 focus:outline-none"
							/>
						</div>
					</div>

					<div class="space-y-2">
						<label for="password" class="ml-1 text-sm font-medium text-slate-300">Пароль</label>
						<div class="relative">
							<Lock class="absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2 text-slate-500" />
							<input
								id="password"
								name="password"
								type="password"
								required
								placeholder="••••••••"
								class="w-full rounded-xl border border-slate-700 bg-slate-800 py-3 pr-4 pl-10 text-white transition-all placeholder:text-slate-600 focus:border-transparent focus:ring-2 focus:ring-blue-600 focus:outline-none"
							/>
						</div>
					</div>
				</div>

				<button
					type="submit"
					disabled={loading}
					class="group flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 font-semibold text-white shadow-lg shadow-blue-900/20 transition-all hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
				>
					{#if loading}
						<div
							class="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white"
						></div>
					{:else}
						Войти в систему
						<ArrowRight class="h-4 w-4 transition-transform group-hover:translate-x-1" />
					{/if}
				</button>

				<div class="border-t border-slate-800 pt-4 text-center">
					<p class="text-xs text-slate-500">
						Доступ разрешен только для сотрудников деканата и студентов.<br />
						При возникновении проблем обратитесь в ИТ-отдел.
					</p>
				</div>
			</form>
		</div>
	</div>
</div>
