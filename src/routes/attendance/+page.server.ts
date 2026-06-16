import { getDb } from '$lib/server/database';
import { Student } from '$lib/server/database/entities/Student';
import { Group } from '$lib/server/database/entities/Group';
import { Attendance } from '$lib/server/database/entities/Attendance';
import { error } from '@sveltejs/kit';

export async function load({ url, locals }) {
	const db = await getDb();
	const user = locals.user;
	if (!user) throw error(401, 'Unauthorized');

	const groups = await db.getRepository(Group).find({ order: { name: 'ASC' } });
	const selectedGroup = url.searchParams.get('group') || (groups.length > 0 ? groups[0].name : '');
	const selectedDate = url.searchParams.get('date') || new Date().toISOString().split('T')[0];
	const selectedSubject = url.searchParams.get('subject') || 'Математика';

	const students = await db.getRepository(Student).find({
		where: { group: selectedGroup },
		order: { name: 'ASC' }
	});

	const attendance = await db.getRepository(Attendance).find({
		where: { group: selectedGroup, date: selectedDate, subject: selectedSubject }
	});

	return {
		groups: JSON.parse(JSON.stringify(groups)),
		students: JSON.parse(JSON.stringify(students)),
		attendance: JSON.parse(JSON.stringify(attendance)),
		selectedGroup,
		selectedDate,
		selectedSubject,
		isAdmin: user.role === 'admin'
	};
}

export const actions = {
	save: async ({ request, locals }) => {
		if (locals.user?.role !== 'admin') throw error(403, 'Forbidden');

		const formData = await request.formData();
		const date = formData.get('date') as string;
		const group = formData.get('group') as string;
		const subject = formData.get('subject') as string;

		const db = await getDb();
		const attendanceRepo = db.getRepository(Attendance);

		// Get all students in group to parse their status from form
		const students = await db.getRepository(Student).find({ where: { group } });

		const promises = students.map(async (student) => {
			const status = (formData.get(`status_${student.id}`) as string) || 'present';

			let record = await attendanceRepo.findOneBy({
				studentId: student.id,
				date,
				subject
			});

			if (record) {
				record.status = status;
			} else {
				record = attendanceRepo.create({
					studentId: student.id,
					group,
					date,
					subject,
					status
				});
			}
			return attendanceRepo.save(record);
		});

		await Promise.all(promises);
		return { success: true };
	}
};
