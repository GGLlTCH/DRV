import { getDb } from '$lib/server/database';
import { SystemSetting } from '$lib/server/database/entities/SystemSetting';

export async function load({ locals }) {
	const db = await getDb();
	const settingsArray = await db.getRepository(SystemSetting).find();

	const settings: Record<string, string> = {};
	settingsArray.forEach((s) => {
		settings[s.key] = s.value;
	});

	return {
		user: locals.user,
		settings
	};
}
