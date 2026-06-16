import { getDb } from '$lib/server/database';
import { Notification } from '$lib/server/database/entities/Notification';
import { Group } from '$lib/server/database/entities/Group';
import { fail, error } from '@sveltejs/kit';

export async function load({ locals }) {
	const db = await getDb();
	const user = locals.user;
	if (!user) throw error(401, 'Unauthorized');

	const groups = await db.getRepository(Group).find({ order: { name: 'ASC' } });

	// In a real app, we'd filter notifications by recipient (student/group)
	// For now, we show all, but we can simulate
	const notifications = await db.getRepository(Notification).find({
		order: { time: 'DESC' }
	});

	return {
		notifications: JSON.parse(JSON.stringify(notifications)),
		groups: JSON.parse(JSON.stringify(groups)),
		isAdmin: user.role === 'admin'
	};
}

export const actions = {
	send: async ({ request, locals }) => {
		if (locals.user?.role !== 'admin') throw error(403, 'Only admins can send notifications');

		const formData = await request.formData();
		const title = formData.get('title') as string;
		const message = formData.get('message') as string;
		const type = formData.get('type') as string; // 'info', 'warning', 'success'

		if (!title || !message) return fail(400, { message: 'Заголовок и сообщение обязательны' });

		const db = await getDb();
		const notification = db.getRepository(Notification).create({
			title,
			message,
			type,
			time: 'Только что',
			read: false
			// recipient: recipient // If we added this to entity
		});

		await db.getRepository(Notification).save(notification);
		return { success: true };
	},
	markAllAsRead: async () => {
		const db = await getDb();
		await db.getRepository(Notification).update({}, { read: true });
		return { success: true };
	},
	delete: async ({ request, locals }) => {
		if (locals.user?.role !== 'admin') throw error(403, 'Forbidden');
		const formData = await request.formData();
		const id = formData.get('id') as string;

		const db = await getDb();
		await db.getRepository(Notification).delete(id);
		return { success: true };
	}
};
