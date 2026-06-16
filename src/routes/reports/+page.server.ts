import { getDb } from '$lib/server/database';
import { Grade } from '$lib/server/database/entities/Grade';
import { Student } from '$lib/server/database/entities/Student';
import { Attendance } from '$lib/server/database/entities/Attendance';

export async function load() {
	const db = await getDb();

	// 1. Grade Distribution
	const grades = await db.getRepository(Grade).find();
	const gradeDistribution = [
		{ name: 'Отлично (5)', value: grades.filter((g) => g.grade === 5).length },
		{ name: 'Хорошо (4)', value: grades.filter((g) => g.grade === 4).length },
		{ name: 'Удовл. (3)', value: grades.filter((g) => g.grade === 3).length },
		{ name: 'Неуд. (2)', value: grades.filter((g) => g.grade === 2).length }
	];

	// 2. Student Status Data
	const students = await db.getRepository(Student).find();
	const studentStatusData = [
		{
			name: 'Активные',
			value: students.filter((s) => s.status === 'active').length,
			color: '#10b981'
		},
		{
			name: 'Академ. отпуск',
			value: students.filter((s) => s.status === 'academic_leave').length,
			color: '#f59e0b'
		},
		{
			name: 'Отчислены',
			value: students.filter((s) => s.status === 'expelled').length,
			color: '#ef4444'
		}
	];

	// 3. Attendance Dynamics
	const attendance = await db.getRepository(Attendance).find({
		order: { date: 'ASC' }
	});
	const grouped: Record<string, { present: number; total: number }> = {};
	for (const a of attendance) {
		if (!grouped[a.date]) grouped[a.date] = { present: 0, total: 0 };
		grouped[a.date].total++;
		if (a.status === 'present') grouped[a.date].present++;
	}
	const dates = Object.keys(grouped).slice(-8);
	const attendanceDynamics = dates.map((date, i) => ({
		name: `Нед ${i + 1}`,
		value: Math.round((grouped[date].present / grouped[date].total) * 100)
	}));

	return {
		gradeDistribution,
		studentStatusData,
		attendanceDynamics:
			attendanceDynamics.length > 0 ? attendanceDynamics : [{ name: 'Нед 1', value: 0 }]
	};
}
