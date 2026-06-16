import { getDb } from '$lib/server/database';
import { Group } from '$lib/server/database/entities/Group';
import { fail } from '@sveltejs/kit';

export async function load() {
	const db = await getDb();
	const groups = await db.getRepository(Group).find({
		order: { name: 'ASC' }
	});

	return {
		groups: JSON.parse(JSON.stringify(groups))
	};
}

export const actions = {
	add: async ({ request }) => {
		const formData = await request.formData();
		const db = await getDb();

		const group = db.getRepository(Group).create({
			name: formData.get('name') as string,
			course: parseInt(formData.get('course') as string),
			specialty: formData.get('specialty') as string,
			curator: formData.get('curator') as string,
			studentsCount: 0
		});

		await db.getRepository(Group).save(group);
		return { success: true };
	},
	update: async ({ request }) => {
		const formData = await request.formData();
		const id = formData.get('id') as string;
		if (!id) return fail(400, { message: 'ID не указан' });

		const db = await getDb();
		const groupRepo = db.getRepository(Group);

		const group = await groupRepo.findOneBy({ id });
		if (!group) return fail(404, { message: 'Группа не найдена' });

		group.name = formData.get('name') as string;
		group.course = parseInt(formData.get('course') as string);
		group.specialty = formData.get('specialty') as string;
		group.curator = formData.get('curator') as string;

		await groupRepo.save(group);
		return { success: true };
	},
	delete: async ({ request }) => {
		const formData = await request.formData();
		const id = formData.get('id') as string;
		if (!id) return fail(400, { message: 'ID не указан' });

		const db = await getDb();
		await db.getRepository(Group).delete(id);

		return { success: true };
	}
};
