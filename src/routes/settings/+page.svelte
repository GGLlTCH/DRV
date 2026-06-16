<script lang="ts">
	import { resolve } from '$app/paths';
	import { Save, Building2, Users } from 'lucide-svelte';
	import { toast } from 'svelte-sonner';
	import { fly } from 'svelte/transition';
	import { enhance } from '$app/forms';
	import { invalidateAll } from '$app/navigation';

	let { data } = $props();
	let activeTab = $state('general');
</script>

<div class="mx-auto max-w-5xl space-y-6 p-6">
	<div>
		<h1 class="text-2xl font-bold text-gray-900">Настройки системы</h1>
		<p class="mt-1 text-sm text-gray-500">Управление параметрами информационной системы</p>
	</div>

	<div class="flex flex-col gap-6 md:flex-row">
		<div class="w-full shrink-0 md:w-64">
			<nav class="space-y-1">
				{#each [{ id: 'general', label: 'Общие настройки', icon: Building2 }, { id: 'users', label: 'Пользователи', icon: Users }] as tab (tab.id)}
					<button
						onclick={() => (activeTab = tab.id)}
						class="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors {activeTab ===
						tab.id
							? 'bg-blue-50 text-blue-700'
							: 'text-gray-600 hover:bg-gray-50'}"
					>
						<tab.icon class="h-4 w-4" />
						{tab.label}
					</button>
				{/each}
			</nav>
		</div>

		<div class="flex-1">
			{#key activeTab}
				<div
					in:fly={{ x: 10, duration: 200 }}
					class="rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
				>
					{#if activeTab === 'general'}
						<form
							method="POST"
							action="?/save"
							use:enhance={() => {
								return async ({ result }) => {
									if (result.type === 'success') {
										toast.success('Настройки успешно сохранены');
										await invalidateAll();
									}
								};
							}}
							class="space-y-6"
						>
							<h2 class="border-b border-gray-200 pb-4 text-lg font-semibold text-gray-900">
								Основные параметры
							</h2>

							<div class="max-w-xl space-y-4">
								<div class="space-y-1">
									<label for="university_name" class="block text-sm font-medium text-gray-700"
										>Название учебного заведения</label
									>
									<input
										id="university_name"
										required
										name="university_name"
										type="text"
										value={data.settings.university_name}
										class="w-full rounded-lg border border-gray-300 px-3 py-2 transition-all outline-none focus:border-transparent focus:ring-2 focus:ring-blue-500"
									/>
								</div>
								<div class="space-y-1">
									<label for="faculty_name" class="block text-sm font-medium text-gray-700"
										>Название факультета/института</label
									>
									<input
										id="faculty_name"
										required
										name="faculty_name"
										type="text"
										value={data.settings.faculty_name}
										class="w-full rounded-lg border border-gray-300 px-3 py-2 transition-all outline-none focus:border-transparent focus:ring-2 focus:ring-blue-500"
									/>
								</div>
								<div class="grid grid-cols-2 gap-4">
									<div class="space-y-1">
										<label for="academic_year" class="block text-sm font-medium text-gray-700"
											>Текущий учебный год</label
										>
										<select
											id="academic_year"
											name="academic_year"
											class="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 outline-none focus:border-transparent focus:ring-2 focus:ring-blue-500"
										>
											<option
												value="2023/2024"
												selected={data.settings.academic_year === '2023/2024'}>2023/2024</option
											>
											<option
												value="2024/2025"
												selected={data.settings.academic_year === '2024/2025'}>2024/2025</option
											>
											<option
												value="2025/2026"
												selected={data.settings.academic_year === '2025/2026'}>2025/2026</option
											>
											<option
												value="2026/2027"
												selected={data.settings.academic_year === '2026/2027'}>2026/2027</option
											>
											{#if !['2023/2024', '2024/2025', '2025/2026', '2026/2027'].includes(data.suggestedYear)}
												<option
													value={data.suggestedYear}
													selected={data.settings.academic_year === data.suggestedYear}
												>
													{data.suggestedYear} (Текущий)
												</option>
											{/if}
										</select>
									</div>
									<div class="space-y-1">
										<label for="semester" class="block text-sm font-medium text-gray-700"
											>Текущий семестр</label
										>
										<select
											id="semester"
											name="semester"
											class="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 outline-none focus:border-transparent focus:ring-2 focus:ring-blue-500"
										>
											<option value="1" selected={data.settings.semester === '1'}
												>Осенний (1)</option
											>
											<option value="2" selected={data.settings.semester === '2'}
												>Весенний (2)</option
											>
										</select>
									</div>
								</div>
								<div class="space-y-1">
									<label for="system_email" class="block text-sm font-medium text-gray-700"
										>Email для системных уведомлений</label
									>
									<input
										id="system_email"
										required
										name="system_email"
										type="email"
										value={data.settings.system_email}
										class="w-full rounded-lg border border-gray-300 px-3 py-2 transition-all outline-none focus:border-transparent focus:ring-2 focus:ring-blue-500"
									/>
								</div>

								<div class="space-y-4 border-t border-gray-200 pt-6">
									<div>
										<h3 class="text-sm font-semibold text-gray-900">
											Шапка для печати документов (ведомости, бегунки)
										</h3>
										<p class="text-xs text-gray-500">
											Официальный многострочный заголовок учебного заведения
										</p>
									</div>
									<div class="space-y-2">
										<input
											name="print_header_line1"
											type="text"
											value={data.settings.print_header_line1 ??
												'Негосударственное аккредитованное некоммерческое'}
											class="w-full rounded-lg border border-gray-300 px-3 py-1.5 text-xs outline-none focus:border-blue-500"
											placeholder="Строка 1"
										/>
										<input
											name="print_header_line2"
											type="text"
											value={data.settings.print_header_line2 ??
												'частное образовательное учреждение высшего образования'}
											class="w-full rounded-lg border border-gray-300 px-3 py-1.5 text-xs outline-none focus:border-blue-500"
											placeholder="Строка 2"
										/>
										<input
											name="print_header_line3"
											type="text"
											value={data.settings.print_header_line3 ??
												'«Академия маркетинга и социально-информационных технологий – ИМСИТ'}
											class="w-full rounded-lg border border-gray-300 px-3 py-1.5 text-xs outline-none focus:border-blue-500"
											placeholder="Строка 3"
										/>
										<input
											name="print_header_line4"
											type="text"
											value={data.settings.print_header_line4 ?? '(г. Краснодар)'}
											class="w-full rounded-lg border border-gray-300 px-3 py-1.5 text-xs outline-none focus:border-blue-500"
											placeholder="Строка 4"
										/>
										<input
											name="print_header_line5"
											type="text"
											value={data.settings.print_header_line5 ?? 'г. Краснодар'}
											class="w-full rounded-lg border border-gray-300 px-3 py-1.5 text-xs outline-none focus:border-blue-500"
											placeholder="Строка 5"
										/>
									</div>
								</div>
							</div>

							<div class="flex justify-end pt-4">
								<button
									type="submit"
									class="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors transition-transform hover:bg-blue-700 active:scale-95"
								>
									<Save class="h-4 w-4" />
									Сохранить изменения
								</button>
							</div>
						</form>
					{:else if activeTab === 'users'}
						<div class="space-y-4 py-12 text-center">
							<div
								class="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-50 text-blue-600"
							>
								<Users class="h-8 w-8" />
							</div>
							<div>
								<p class="font-medium text-gray-900">Управление пользователями</p>
								<p class="mt-1 text-sm text-gray-500">
									Для управления администраторами перейдите в специальный раздел
								</p>
							</div>
							<a
								href={resolve('/users')}
								class="inline-block rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
							>
								Перейти к списку
							</a>
						</div>
					{:else}
						<div class="py-12 text-center text-gray-500">
							<p>Настройки данного раздела находятся в разработке</p>
						</div>
					{/if}
				</div>
			{/key}
		</div>
	</div>
</div>
