import { getDb } from '$lib/server/database';
import { Student } from '$lib/server/database/entities/Student';
import { Group } from '$lib/server/database/entities/Group';
import { Teacher } from '$lib/server/database/entities/Teacher';
import { Notification } from '$lib/server/database/entities/Notification';
import { Attendance } from '$lib/server/database/entities/Attendance';
import { Schedule } from '$lib/server/database/entities/Schedule';
import { Grade } from '$lib/server/database/entities/Grade';
import { error } from '@sveltejs/kit';

export async function load({ locals }) {
	const db = await getDb();
	const user = locals.user;
	if (!user) throw error(401, 'Unauthorized');

	if (user.role === 'admin') {
		const [studentCount, groupCount, teacherCount] = await Promise.all([
			db.getRepository(Student).count(),
			db.getRepository(Group).count(),
			db.getRepository(Teacher).count()
		]);

		const [newStudents, newGroups] = await Promise.all([
			db.getRepository(Student).countBy({ course: 1 }),
			db.getRepository(Group).countBy({ course: 1 })
		]);

		const recentNotifs = await db.getRepository(Notification).find({
			take: 4,
			order: { time: 'DESC' }
		});

		const attendanceRecords = await db.getRepository(Attendance).find({
			order: { date: 'ASC' }
		});

		const dayNames = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
		const grouped: Record<string, { present: number; total: number }> = {};
		for (const r of attendanceRecords) {
			if (!grouped[r.date]) grouped[r.date] = { present: 0, total: 0 };
			grouped[r.date].total++;
			if (r.status === 'present') grouped[r.date].present++;
		}

		const sortedDates = Object.keys(grouped).sort();
		const recentDates = sortedDates.slice(-7);

		const attendanceData = recentDates.map((date) => ({
			name: dayNames[new Date(date).getDay()] || 'Дн',
			dateStr: new Date(date).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' }),
			value:
				grouped[date].total > 0
					? Math.round((grouped[date].present / grouped[date].total) * 100)
					: 0,
			present: grouped[date].present,
			total: grouped[date].total
		}));

		return {
			isAdmin: true,
			stats: {
				studentCount,
				groupCount,
				teacherCount,
				newStudents,
				newGroups
			},
			recentNotifs: JSON.parse(JSON.stringify(recentNotifs)),
			attendanceData
		};
	} else {
		// Student Dashboard
		const student = await db.getRepository(Student).findOneBy({ id: user.studentId });
		if (!student) throw error(404, 'Student record not found');

		const [myNotifs, mySchedule, myAttendance, myGrades] = await Promise.all([
			db.getRepository(Notification).find({ take: 4, order: { time: 'DESC' } }),
			db.getRepository(Schedule).find({ where: { group: student.group }, take: 3 }),
			db.getRepository(Attendance).find({ where: { studentId: student.id } }),
			db.getRepository(Grade).find({ where: { studentId: student.id } })
		]);

		const attendanceRate =
			myAttendance.length > 0
				? Math.round(
						(myAttendance.filter((a) => a.status === 'present').length / myAttendance.length) * 100
					)
				: 0;

		const gradedRecords = myGrades.filter((g) => g.grade > 0);
		const liveGpa =
			gradedRecords.length > 0
				? gradedRecords.reduce((sum, g) => sum + g.grade, 0) / gradedRecords.length
				: 0;

		// Calculate rank/percentile
		const allStudents = await db.getRepository(Student).find({ select: { gpa: true } });
		const gpas = allStudents.map((s) => s.gpa).sort((a, b) => b - a);
		const rank = gpas.indexOf(student.gpa) + 1;
		const totalStudentsCount = gpas.length || 1;
		const percentile = Math.round((rank / totalStudentsCount) * 100);
		const gpaTrend =
			percentile <= 10
				? 'Топ 10%'
				: percentile <= 25
					? 'Топ 25%'
					: percentile <= 50
						? 'Топ 50%'
						: 'В норме';

		const attendanceTrend =
			attendanceRate >= 90 ? 'Отлично' : attendanceRate >= 75 ? 'Норма' : 'Внимание';

		// ECTS calculation
		const completedCredits =
			(student.course - 1) * 60 + gradedRecords.filter((g) => g.grade >= 3).length * 5;

		return {
			isAdmin: false,
			student: JSON.parse(JSON.stringify(student)),
			stats: {
				gpa: liveGpa,
				attendanceRate,
				credits: completedCredits,
				gpaTrend,
				attendanceTrend
			},
			recentNotifs: JSON.parse(JSON.stringify(myNotifs)),
			schedule: JSON.parse(JSON.stringify(mySchedule))
		};
	}
}
