import { getDb } from './index';
import { Student } from './entities/Student';
import { Group } from './entities/Group';
import { Teacher } from './entities/Teacher';
import { Notification } from './entities/Notification';
import { Schedule } from './entities/Schedule';
import { Grade } from './entities/Grade';
import { User } from './entities/User';
import { Attendance } from './entities/Attendance';
import { SystemSetting } from './entities/SystemSetting';
import { getCurrentAcademicYear, getCurrentSemester } from '../../utils/academic';
import bcrypt from 'bcryptjs';

export async function seedDatabase() {
	const db = await getDb();

	// Seed Settings
	const settingRepo = db.getRepository(SystemSetting);
	const settingCount = await settingRepo.count();
	if (settingCount === 0) {
		console.log('Seeding default settings...');
		await settingRepo.save([
			{ key: 'university_name', value: 'Государственный Технический Университет' },
			{ key: 'faculty_name', value: 'Факультет Информационных Технологий' },
			{ key: 'academic_year', value: getCurrentAcademicYear() },
			{ key: 'semester', value: getCurrentSemester() },
			{ key: 'system_email', value: 'dekanat@edu.ru' }
		]);
	}

	// Check if users already exist
	const userRepo = db.getRepository(User);
	const userCount = await userRepo.count();
	if (userCount === 0) {
		console.log('Creating default admin user...');
		const admin = userRepo.create({
			username: 'admin',
			passwordHash: await bcrypt.hash('admin', 10),
			name: 'Администратор',
			role: 'admin'
		});
		await userRepo.save(admin);
	}

	// Check if data already exists
	const studentRepo = db.getRepository(Student);
	const count = await studentRepo.count();
	if (count > 0) return;

	console.log('Seeding database...');

	const {
		MOCK_STUDENTS,
		MOCK_GROUPS,
		MOCK_TEACHERS,
		MOCK_NOTIFICATIONS,
		MOCK_SCHEDULE,
		MOCK_GRADES
	} = await import('../../../../reference/src/data/mockData');

	await db.getRepository(Student).save(MOCK_STUDENTS.map((s) => ({ ...s, id: undefined })));
	await db.getRepository(Group).save(MOCK_GROUPS.map((g) => ({ ...g, id: undefined })));
	await db.getRepository(Teacher).save(MOCK_TEACHERS.map((t) => ({ ...t, id: undefined })));
	await db
		.getRepository(Notification)
		.save(MOCK_NOTIFICATIONS.map((n) => ({ ...n, id: undefined })));
	await db.getRepository(Schedule).save(MOCK_SCHEDULE.map((s) => ({ ...s, id: undefined })));
	await db.getRepository(Grade).save(MOCK_GRADES);

	// Mock Attendance
	const attendanceData = [
		{ date: '2023-10-01', presentCount: 95, totalCount: 100 },
		{ date: '2023-10-02', presentCount: 92, totalCount: 100 },
		{ date: '2023-10-03', presentCount: 88, totalCount: 100 },
		{ date: '2023-10-04', presentCount: 90, totalCount: 100 },
		{ date: '2023-10-05', presentCount: 85, totalCount: 100 },
		{ date: '2023-10-06', presentCount: 70, totalCount: 100 }
	];
	await db.getRepository(Attendance).save(attendanceData);

	console.log('Database seeded successfully!');
}
