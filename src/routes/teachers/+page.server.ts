import { getDb } from '$lib/server/database';
import { Teacher } from '$lib/server/database/entities/Teacher';
import { Like } from 'typeorm';
import { fail } from '@sveltejs/kit';

export async function load({ url }) {
	const db = await getDb();
	const searchTerm = url.searchParams.get('search') || '';

	const teachers = await db.getRepository(Teacher).find({
		where: [{ name: Like(`%${searchTerm}%`) }, { department: Like(`%${searchTerm}%`) }],
		order: { name: 'ASC' }
	});

	return {
		teachers: JSON.parse(JSON.stringify(teachers)),
		searchTerm
	};
}

export const actions = {
	add: async ({ request }) => {
		const formData = await request.formData();
		const name = formData.get('name') as string;
		const department = formData.get('department') as string;
		const degree = formData.get('degree') as string;
		const email = formData.get('email') as string;
		const phone = formData.get('phone') as string;
		const subjectsString = formData.get('subjects') as string;

		if (!name || !department || !degree) {
			return fail(400, { message: 'Основные поля обязательны' });
		}

		const subjects = subjectsString
			.split(',')
			.map((s) => s.trim())
			.filter(Boolean);

		const db = await getDb();
		const teacher = db.getRepository(Teacher).create({
			name,
			department,
			degree,
			email,
			phone,
			subjects
		});

		await db.getRepository(Teacher).save(teacher);
		return { success: true };
	},
	update: async ({ request }) => {
		const formData = await request.formData();
		const id = formData.get('id') as string;
		const name = formData.get('name') as string;
		const department = formData.get('department') as string;
		const degree = formData.get('degree') as string;
		const email = formData.get('email') as string;
		const phone = formData.get('phone') as string;
		const subjectsString = formData.get('subjects') as string;

		if (!id || !name || !department) {
			return fail(400, { message: 'ID и основные поля обязательны' });
		}

		const subjects = subjectsString
			.split(',')
			.map((s) => s.trim())
			.filter(Boolean);

		const db = await getDb();
		await db.getRepository(Teacher).update(id, {
			name,
			department,
			degree,
			email,
			phone,
			subjects
		});

		return { success: true };
	},
	delete: async ({ request }) => {
		const formData = await request.formData();
		const id = formData.get('id') as string;
		if (!id) return fail(400, { message: 'ID не указан' });

		const db = await getDb();
		await db.getRepository(Teacher).delete(id);

		return { success: true };
	}
};
