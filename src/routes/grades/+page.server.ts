import { getDb } from '$lib/server/database';
import { Student } from '$lib/server/database/entities/Student';
import { Grade } from '$lib/server/database/entities/Grade';
import { Group } from '$lib/server/database/entities/Group';
import { In } from 'typeorm';
import { error, fail } from '@sveltejs/kit';

export async function load({ url, locals }) {
	const db = await getDb();
	const user = locals.user;

	if (!user) throw error(401, 'Unauthorized');

	const selectedSemester = parseInt(url.searchParams.get('semester') as string) || 0;
	const selectedSubject = url.searchParams.get('subject') || '';

	if (user.role === 'student') {
		if (!user.studentId) throw error(403, 'User not linked to a student record');

		const allStudentGrades = await db.getRepository(Grade).find({
			where: { studentId: user.studentId },
			select: ['subject']
		});
		const availableSubjects = Array.from(new Set(allStudentGrades.map((g) => g.subject))).sort();

		const [student, grades] = await Promise.all([
			db.getRepository(Student).findOneBy({ id: user.studentId }),
			db.getRepository(Grade).find({
				where: {
					studentId: user.studentId,
					...(selectedSemester > 0 ? { semester: selectedSemester } : {}),
					...(selectedSubject ? { subject: selectedSubject } : {})
				}
			})
		]);

		return {
			students: student ? [JSON.parse(JSON.stringify(student))] : [],
			grades: JSON.parse(JSON.stringify(grades)),
			availableSubjects,
			groups: [],
			selectedGroup: student?.group || '',
			selectedSemester,
			selectedSubject,
			isStudent: true
		};
	}

	// Admin view
	const groups = await db.getRepository(Group).find({ order: { name: 'ASC' } });
	const selectedGroup = url.searchParams.get('group') || (groups.length > 0 ? groups[0].name : '');

	const students = await db.getRepository(Student).find({
		where: { group: selectedGroup },
		order: { name: 'ASC' }
	});

	const studentIds = students.map((s) => s.id);
	let grades: Grade[] = [];
	let availableSubjects: string[] = [];

	if (studentIds.length > 0) {
		const allGroupGrades = await db.getRepository(Grade).find({
			where: { studentId: In(studentIds) },
			select: ['subject']
		});
		availableSubjects = Array.from(new Set(allGroupGrades.map((g) => g.subject))).sort();

		grades = await db.getRepository(Grade).find({
			where: {
				studentId: In(studentIds),
				...(selectedSemester > 0 ? { semester: selectedSemester } : {}),
				...(selectedSubject ? { subject: selectedSubject } : {})
			}
		});
	}

	return {
		groups: JSON.parse(JSON.stringify(groups)),
		students: JSON.parse(JSON.stringify(students)),
		grades: JSON.parse(JSON.stringify(grades)),
		availableSubjects,
		selectedGroup,
		selectedSemester,
		selectedSubject,
		isStudent: false
	};
}

export const actions = {
	updateGrade: async ({ request, locals }) => {
		if (locals.user?.role !== 'admin') throw error(403, 'Forbidden');

		const formData = await request.formData();
		const studentId = formData.get('studentId') as string;
		const subject = formData.get('subject') as string;
		const value = parseInt(formData.get('value') as string);

		const db = await getDb();
		const gradeRepo = db.getRepository(Grade);

		let grade = await gradeRepo.findOneBy({ studentId, subject });

		if (grade) {
			grade.grade = value;
			grade.date = new Date().toISOString().split('T')[0];
		} else {
			grade = gradeRepo.create({
				studentId,
				subject,
				grade: value,
				date: new Date().toISOString().split('T')[0],
				type: 'exam'
			});
		}

		await gradeRepo.save(grade);

		const allStudentGrades = await gradeRepo.findBy({ studentId });
		const graded = allStudentGrades.filter((g) => g.grade > 0);
		const avg = graded.length > 0 ? graded.reduce((sum, g) => sum + g.grade, 0) / graded.length : 0;
		await db.getRepository(Student).update(studentId, { gpa: avg });

		return { success: true };
	},
	addSubject: async ({ request, locals }) => {
		if (locals.user?.role !== 'admin') throw error(403, 'Forbidden');

		const formData = await request.formData();
		const group = formData.get('group') as string;
		const subject = formData.get('subject') as string;
		const semester = parseInt(formData.get('semester') as string) || 1;

		if (!group || !subject) {
			return fail(400, { message: 'Группа и название предмета обязательны' });
		}

		const db = await getDb();
		const students = await db.getRepository(Student).find({ where: { group } });

		const gradeRepo = db.getRepository(Grade);
		const gradePromises = students.map((student) => {
			const grade = gradeRepo.create({
				studentId: student.id,
				subject,
				grade: 0,
				semester,
				type: 'exam',
				date: new Date().toISOString().split('T')[0]
			});
			return gradeRepo.save(grade);
		});

		await Promise.all(gradePromises);
		return { success: true };
	}
};
