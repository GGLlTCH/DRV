import { getDb } from '$lib/server/database';
import { ExamSheet } from '$lib/server/database/entities/ExamSheet';
import { Student } from '$lib/server/database/entities/Student';
import { Teacher } from '$lib/server/database/entities/Teacher';
import { Grade } from '$lib/server/database/entities/Grade';
import { error, fail } from '@sveltejs/kit';

export async function load({ locals }) {
	const db = await getDb();
	const user = locals.user;
	if (!user) throw error(401, 'Unauthorized');

	let sheets;
	if (user.role === 'admin') {
		sheets = await db.getRepository(ExamSheet).find({ order: { issueDate: 'DESC' } });
	} else {
		sheets = await db.getRepository(ExamSheet).find({
			where: { studentId: user.studentId },
			order: { issueDate: 'DESC' }
		});
	}

	const [students, teachers] = await Promise.all([
		db.getRepository(Student).find({ order: { name: 'ASC' } }),
		db.getRepository(Teacher).find({ order: { name: 'ASC' } })
	]);

	return {
		sheets: JSON.parse(JSON.stringify(sheets)),
		students: JSON.parse(JSON.stringify(students)),
		teachers: JSON.parse(JSON.stringify(teachers)),
		isAdmin: user.role === 'admin'
	};
}

export const actions = {
	issue: async ({ request, locals }) => {
		if (locals.user?.role !== 'admin') throw error(403, 'Forbidden');

		const formData = await request.formData();
		const studentId = formData.get('studentId') as string;
		const teacher = formData.get('teacher') as string;
		const subject = formData.get('subject') as string;
		const type = formData.get('type') as string;
		const expiryDate = formData.get('expiryDate') as string;

		const db = await getDb();
		const student = await db.getRepository(Student).findOneBy({ id: studentId });
		if (!student) return fail(404, { message: 'Студент не найден' });

		const issueDate = new Date().toISOString().split('T')[0];
		if (expiryDate < issueDate) {
			return fail(400, { message: 'Дата окончания действия не может быть раньше даты выдачи' });
		}

		const sheet = db.getRepository(ExamSheet).create({
			studentId,
			studentName: student.name,
			group: student.group,
			subject,
			teacher,
			type,
			issueDate,
			expiryDate,
			status: 'issued'
		});

		await db.getRepository(ExamSheet).save(sheet);
		return { success: true };
	},
	close: async ({ request, locals }) => {
		if (locals.user?.role !== 'admin') throw error(403, 'Forbidden');

		const formData = await request.formData();
		const id = formData.get('id') as string;
		const gradeValue = parseInt(formData.get('grade') as string);

		const db = await getDb();
		const sheetRepo = db.getRepository(ExamSheet);
		const sheet = await sheetRepo.findOneBy({ id });

		if (!sheet) return fail(404, { message: 'Бегунок не найден' });

		sheet.status = 'closed';
		sheet.grade = gradeValue;
		await sheetRepo.save(sheet);

		// Also update/create the main grade entry
		const gradeRepo = db.getRepository(Grade);
		let gradeEntry = await gradeRepo.findOneBy({
			studentId: sheet.studentId,
			subject: sheet.subject
		});

		if (!gradeEntry) {
			gradeEntry = gradeRepo.create({
				studentId: sheet.studentId,
				subject: sheet.subject,
				grade: gradeValue,
				semester: 1, // Fallback
				type: sheet.type
			});
		} else {
			gradeEntry.grade = gradeValue;
		}
		await gradeRepo.save(gradeEntry);

		return { success: true };
	},
	delete: async ({ request, locals }) => {
		if (locals.user?.role !== 'admin') throw error(403, 'Forbidden');
		const formData = await request.formData();
		const id = formData.get('id') as string;
		const db = await getDb();
		await db.getRepository(ExamSheet).delete(id);
		return { success: true };
	}
};
