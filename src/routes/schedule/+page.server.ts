import { getDb } from '$lib/server/database';
import { Schedule } from '$lib/server/database/entities/Schedule';
import { Group } from '$lib/server/database/entities/Group';
import { Teacher } from '$lib/server/database/entities/Teacher';
import { fail } from '@sveltejs/kit';

export async function load({ url }) {
	const db = await getDb();
	const groups = await db.getRepository(Group).find({ order: { name: 'ASC' } });
	const teachers = await db.getRepository(Teacher).find({ order: { name: 'ASC' } });

	const selectedGroup =
		url.searchParams.get('group') || (groups.length > 0 ? groups[0].name : 'ИВТ-21');

	const schedule = await db.getRepository(Schedule).find({
		where: { group: selectedGroup },
		order: { day: 'ASC', time: 'ASC' }
	});

	return {
		schedule: JSON.parse(JSON.stringify(schedule)),
		groups: JSON.parse(JSON.stringify(groups)),
		teachers: JSON.parse(JSON.stringify(teachers)),
		selectedGroup
	};
}

export const actions = {
	add: async ({ request }) => {
		const formData = await request.formData();
		const db = await getDb();

		const item = db.getRepository(Schedule).create({
			group: formData.get('group') as string,
			subject: formData.get('subject') as string,
			teacher: formData.get('teacher') as string,
			room: formData.get('room') as string,
			day: formData.get('day') as string,
			time: formData.get('time') as string,
			type: formData.get('type') as string
		});

		await db.getRepository(Schedule).save(item);
		return { success: true };
	},
	update: async ({ request }) => {
		const formData = await request.formData();
		const id = formData.get('id') as string;
		if (!id) return fail(400, { message: 'ID не указан' });

		const db = await getDb();
		await db.getRepository(Schedule).update(id, {
			subject: formData.get('subject') as string,
			teacher: formData.get('teacher') as string,
			room: formData.get('room') as string,
			day: formData.get('day') as string,
			time: formData.get('time') as string,
			type: formData.get('type') as string
		});

		return { success: true };
	},
	delete: async ({ request }) => {
		const formData = await request.formData();
		const id = formData.get('id') as string;
		if (!id) return fail(400, { message: 'ID не указан' });

		const db = await getDb();
		await db.getRepository(Schedule).delete(id);

		return { success: true };
	}
};
