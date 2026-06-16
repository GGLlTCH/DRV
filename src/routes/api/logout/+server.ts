export const POST = async ({ cookies }) => {
	console.log('API Logout triggered - Force clearing cookie');
	cookies.delete('glitch_session', { path: '/' });
	return new Response(null, { status: 200 });
};
