import { seedDatabase } from '$lib/server/database/seed';
import { getDb } from '$lib/server/database';
import { User } from '$lib/server/database/entities/User';
import { redirect, type Handle } from '@sveltejs/kit';

// Seed database on startup
seedDatabase().catch(console.error);

export const handle: Handle = async ({ event, resolve }) => {
	const sessionId = event.cookies.get('glitch_session');
	console.log(
		`[Hook] Path: ${event.url.pathname}, SessionID: ${sessionId ? 'PRESENT' : 'MISSING'}`
	);

	if (sessionId) {
		const db = await getDb();
		const user = await db.getRepository(User).findOneBy({ id: sessionId });
		if (user) {
			event.locals.user = {
				id: user.id,
				username: user.username,
				name: user.name,
				role: user.role,
				studentId: user.studentId
			};
			console.log(`[Hook] User loaded: ${user.username}`);
		} else {
			console.log(`[Hook] Session ID ${sessionId} not found in database`);
		}
	}

	const publicRoutes = ['/login', '/register'];
	const isPublicRoute =
		publicRoutes.includes(event.url.pathname) || event.url.pathname.startsWith('/api/public');

	if (!event.locals.user && !isPublicRoute) {
		throw redirect(302, '/login');
	}

	if (event.locals.user && publicRoutes.includes(event.url.pathname)) {
		throw redirect(302, '/');
	}

	// Role-based guards
	const user = event.locals.user;
	if (user && user.role === 'student') {
		const adminOnlyRoutes = [
			'/users',
			'/settings',
			'/reports',
			'/students',
			'/teachers',
			'/groups'
		];
		if (adminOnlyRoutes.some((route) => event.url.pathname.startsWith(route))) {
			throw redirect(302, '/');
		}
	}

	const response = await resolve(event);
	return response;
};
