import { getDb } from '$lib/server/database';
import { User } from '$lib/server/database/entities/User';
import { fail } from '@sveltejs/kit';
import bcrypt from 'bcryptjs';

export async function load({ locals }) {
	// Only admins can see this
	if (locals.user?.role !== 'admin') {
		return { users: [] };
	}

	const db = await getDb();
	const users = await db.getRepository(User).find({
		order: { name: 'ASC' }
	});

	return {
		users: JSON.parse(JSON.stringify(users))
	};
}

export const actions = {
	register: async ({ request, locals }) => {
		if (locals.user?.role !== 'admin') {
			return fail(403, { message: 'Недостаточно прав' });
		}

		const data = await request.formData();
		const username = data.get('username') as string;
		const password = data.get('password') as string;
		const name = data.get('name') as string;

		if (!username || !password || !name) {
			return fail(400, { message: 'Заполните все поля' });
		}

		const db = await getDb();
		const userRepo = db.getRepository(User);

		const existing = await userRepo.findOneBy({ username });
		if (existing) {
			return fail(400, { message: 'Пользователь с таким логином уже существует' });
		}

		const newUser = userRepo.create({
			username,
			passwordHash: await bcrypt.hash(password, 10),
			name,
			role: 'admin'
		});

		await userRepo.save(newUser);

		return { success: true };
	},
	delete: async ({ request, locals }) => {
		if (locals.user?.role !== 'admin') {
			return fail(403, { message: 'Недостаточно прав' });
		}

		const data = await request.formData();
		const id = data.get('id') as string;

		// Prevent self-deletion
		if (id === locals.user.id) {
			return fail(400, { message: 'Вы не можете удалить самого себя' });
		}

		const db = await getDb();
		await db.getRepository(User).delete(id);

		return { success: true };
	}
};
