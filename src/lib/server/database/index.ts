import 'reflect-metadata';
import { DataSource, type DataSourceOptions } from 'typeorm';
import { Student } from './entities/Student';
import { Group } from './entities/Group';
import { Teacher } from './entities/Teacher';
import { Application } from './entities/Application';
import { Notification } from './entities/Notification';
import { Schedule } from './entities/Schedule';
import { Grade } from './entities/Grade';
import { User } from './entities/User';
import { Attendance } from './entities/Attendance';
import { SystemSetting } from './entities/SystemSetting';
import { ExamSheet } from './entities/ExamSheet';
import { env } from '$env/dynamic/private';

const dbType = env.DB_TYPE || 'mariadb';

const commonOptions = {
	synchronize: true,
	logging: false,
	entities: [
		Student,
		Group,
		Teacher,
		Application,
		Notification,
		Schedule,
		Grade,
		User,
		Attendance,
		SystemSetting,
		ExamSheet
	],
	migrations: [],
	subscribers: []
};

const options: DataSourceOptions =
	dbType === 'sqlite'
		? {
				type: 'sqlite',
				database: env.DB_FILE || './database.sqlite',
				...commonOptions
			}
		: {
				type: dbType === 'mysql' ? 'mysql' : 'mariadb',
				host: env.DB_HOST || 'localhost',
				port: parseInt(env.DB_PORT || '3306'),
				username: env.DB_USER || 'root',
				password: env.DB_PASSWORD || '',
				database: env.DB_NAME || 'glitch',
				...commonOptions
			};

export const AppDataSource = new DataSource(options);

export async function getDb() {
	if (!AppDataSource.isInitialized) {
		await AppDataSource.initialize();
		console.log(`Database connection established successfully using ${dbType}`);
	}
	return AppDataSource;
}
