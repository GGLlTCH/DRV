import { getDb } from '$lib/server/database';
import { User } from '$lib/server/database/entities/User';
import { fail, redirect } from '@sveltejs/kit';
import bcrypt from 'bcryptjs';

export const actions = {
	login: async ({ request, cookies }) => {
		const data = await request.formData();
		const username = data.get('username') as string;
		const password = data.get('password') as string;

		if (!username || !password) {
			return fail(400, { message: 'Введите имя пользователя и пароль' });
		}

		const db = await getDb();
		const user = await db.getRepository(User).findOneBy({ username });
		console.log(`[Login] Username: ${username}, User found: ${!!user}`);

		if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
			console.log(`[Login] Auth failed for ${username}`);
			return fail(400, { message: 'Неверное имя пользователя или пароль' });
		}
		console.log(`[Login] Auth success for ${username}, ID: ${user.id}`);

		cookies.set('glitch_session', user.id, {
			path: '/',
			httpOnly: true,
			sameSite: 'lax',
			secure: false,
			maxAge: 60 * 60 * 24 * 7 // 1 week
		});

		throw redirect(302, '/');
	},
	logout: async ({ cookies }) => {
		console.log('Logging out...');
		cookies.delete('glitch_session', { path: '/' });
		throw redirect(302, '/login');
	}
};
