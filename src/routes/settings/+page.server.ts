import { getDb } from '$lib/server/database';
import { SystemSetting } from '$lib/server/database/entities/SystemSetting';
import { getCurrentAcademicYear, getCurrentSemester } from '$lib/utils/academic';

export async function load() {
	const db = await getDb();
	const settingsArray = await db.getRepository(SystemSetting).find();

	const settings: Record<string, string> = {};
	settingsArray.forEach((s) => {
		settings[s.key] = s.value;
	});

	return {
		settings,
		suggestedYear: getCurrentAcademicYear(),
		suggestedSemester: getCurrentSemester()
	};
}

export const actions = {
	save: async ({ request }) => {
		const formData = await request.formData();
		const db = await getDb();
		const settingRepo = db.getRepository(SystemSetting);

		const keys = [
			'university_name',
			'faculty_name',
			'academic_year',
			'semester',
			'system_email',
			'print_header_line1',
			'print_header_line2',
			'print_header_line3',
			'print_header_line4',
			'print_header_line5'
		];

		const updates = keys.map((key) => ({
			key,
			value: (formData.get(key) as string) || ''
		}));

		await settingRepo.save(updates);

		return { success: true };
	}
};
