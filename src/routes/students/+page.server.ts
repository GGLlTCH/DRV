import { getDb } from '$lib/server/database';
import { Student } from '$lib/server/database/entities/Student';
import { Group } from '$lib/server/database/entities/Group';
import { User } from '$lib/server/database/entities/User';
import { fail } from '@sveltejs/kit';
import bcrypt from 'bcryptjs';
import fs from 'fs';
import PDFParser from 'pdf2json';

export async function load({ url }) {
	const db = await getDb();
	const searchTerm = url.searchParams.get('search') || '';

	const studentQb = db.getRepository(Student).createQueryBuilder('student');
	if (searchTerm) {
		const termLower = searchTerm.toLowerCase();
		const termCap = termLower.charAt(0).toUpperCase() + termLower.slice(1);
		const termUpper = searchTerm.toUpperCase();
		studentQb.where(
			'(student.name LIKE :lower OR student.name LIKE :cap OR student.name LIKE :upper OR student.group LIKE :term)',
			{
				lower: `%${termLower}%`,
				cap: `%${termCap}%`,
				upper: `%${termUpper}%`,
				term: `%${searchTerm}%`
			}
		);
	}
	studentQb.orderBy('student.name', 'ASC');

	const [students, groups, users] = await Promise.all([
		studentQb.getMany(),
		db.getRepository(Group).find({ order: { name: 'ASC' } }),
		db.getRepository(User).find({ where: { role: 'student' } })
	]);

	return {
		students: JSON.parse(JSON.stringify(students)),
		groups: JSON.parse(JSON.stringify(groups)),
		users: JSON.parse(JSON.stringify(users)),
		searchTerm
	};
}

export const actions = {
	add: async ({ request }) => {
		const formData = await request.formData();
		const db = await getDb();

		const groupName = formData.get('group') as string;
		let course = 1;
		if (groupName) {
			const group = await db.getRepository(Group).findOneBy({ name: groupName });
			if (group) {
				course = group.course;
			}
		}

		const student = db.getRepository(Student).create({
			name: formData.get('name') as string,
			group: groupName,
			course: course,
			email: formData.get('email') as string,
			phone: formData.get('phone') as string,
			status: formData.get('status') as string,
			gpa: 0 // Initialize GPA to 0.0 for new students
		});

		await db.getRepository(Student).save(student);
		return { success: true };
	},
	update: async ({ request }) => {
		const formData = await request.formData();
		const id = formData.get('id') as string;
		if (!id) return fail(400, { message: 'ID не указан' });

		const db = await getDb();
		const studentRepo = db.getRepository(Student);

		const student = await studentRepo.findOneBy({ id });
		if (!student) return fail(404, { message: 'Студент не найден' });

		student.name = formData.get('name') as string;
		student.group = formData.get('group') as string;
		student.course = parseInt(formData.get('course') as string);
		student.email = formData.get('email') as string;
		student.phone = formData.get('phone') as string;
		student.status = formData.get('status') as string;

		await studentRepo.save(student);
		return { success: true };
	},
	delete: async ({ request }) => {
		const formData = await request.formData();
		const id = formData.get('id') as string;
		if (!id) return fail(400, { message: 'ID не указан' });

		const db = await getDb();
		await db.getRepository(Student).delete(id);

		return { success: true };
	},
	createAccount: async ({ request }) => {
		const formData = await request.formData();
		const studentId = formData.get('studentId') as string;
		const username = formData.get('username') as string;
		const password = formData.get('password') as string;

		if (!studentId || !username || !password) {
			return fail(400, { message: 'Все поля обязательны' });
		}

		const db = await getDb();
		const userRepo = db.getRepository(User);
		const studentRepo = db.getRepository(Student);

		// Check if student exists
		const student = await studentRepo.findOneBy({ id: studentId });
		if (!student) return fail(404, { message: 'Студент не найден' });

		// Check if username taken
		const existingUser = await userRepo.findOneBy({ username });
		if (existingUser) return fail(400, { message: 'Логин уже занят' });

		// Check if student already has account
		const studentAccount = await userRepo.findOneBy({ studentId });
		if (studentAccount) return fail(400, { message: 'У студента уже есть аккаунт' });

		const user = userRepo.create({
			username,
			passwordHash: await bcrypt.hash(password, 10),
			name: student.name,
			role: 'student',
			studentId: student.id
		});

		await userRepo.save(user);
		return { success: true };
	},
	parseImport: async ({ request }) => {
		const formData = await request.formData();
		const useRef = formData.get('useReferenceFile') as string;
		const manualText = formData.get('manualText') as string;
		const file = formData.get('pdfFile') as File;
		const customYear = formData.get('customYear') as string;

		let rawText: string;

		if (manualText && manualText.trim()) {
			rawText = manualText;
		} else {
			let buffer: Buffer;
			if (useRef === 'true') {
				try {
					buffer = fs.readFileSync('f:/glitch/reference/prikaz_zachis_spo_dog.pdf');
				} catch {
					return fail(500, { message: 'Не удалось прочитать встроенный PDF файл приказа' });
				}
			} else if (file && file.size > 0) {
				const arrayBuffer = await file.arrayBuffer();
				buffer = Buffer.from(arrayBuffer);
			} else {
				return fail(400, { message: 'Выберите файл или вставьте текст таблицы' });
			}

			// Parse buffer with pdf2json
			rawText = await new Promise((resolve, reject) => {
				const pdfParser = new PDFParser(null, true);
				pdfParser.on('pdfParser_dataError', (errData: { parserError: unknown }) =>
					reject(errData.parserError)
				);
				pdfParser.on('pdfParser_dataReady', () => {
					resolve(
						(pdfParser as unknown as { getRawTextContent: () => string }).getRawTextContent()
					);
				});
				pdfParser.parseBuffer(buffer);
			});
		}

		const lines = rawText.split('\n');

		interface SpecHeader {
			idx: number;
			text: string;
		}

		interface StudentCandidate {
			idx: number;
			name: string;
			gpa: number;
		}

		const specHeaders: SpecHeader[] = [];
		const studentCandidates: StudentCandidate[] = [];

		lines.forEach((line, idx) => {
			const trimmed = line.trim();
			if (trimmed.includes('Специальность')) {
				const match = trimmed.match(/Специальность\s+([0-9.]+\s+[А-Яа-яЁё\s()-]+)/);
				let specText = match
					? match[1].trim().replace(/\s+/g, ' ')
					: trimmed
							.replace(/.*Специальность\s*/, '')
							.trim()
							.replace(/\s+/g, ' ');
				// Strip the leading code (e.g. 09.02.07) to leave pure text
				specText = specText.replace(/^[0-9.]+\s+/, '').trim();
				if (specText) {
					specText = specText.charAt(0).toUpperCase() + specText.slice(1);
				}
				specHeaders.push({ idx, text: specText });
			}

			// Extract row starting with index dot, supporting integer/float GPAs and complete names
			const studentMatch = trimmed.match(/^(\d+)\.\s+([А-Яа-яЁё\s.-]+?)\s*(\d+(?:[,.]\d+)?)?\s*$/);
			let nameCandidate = '';
			let gpaVal = 0.0;

			if (studentMatch) {
				nameCandidate = studentMatch[2];
				if (studentMatch[3]) gpaVal = parseFloat(studentMatch[3].replace(',', '.'));
			} else {
				const altMatch = trimmed.match(/^(\d+)\.\s+([А-Яа-яЁё\s.-]{5,})/);
				if (altMatch) {
					nameCandidate = altMatch[2].replace(/\s*\d+(?:[,.]\d+)?\s*$/, '');
				}
			}

			if (nameCandidate) {
				// Word healing: merge chunks split by multi-column PDF layouts
				const parts = nameCandidate.replace(/\s+/g, ' ').trim().split(' ');
				const healed: string[] = [];
				for (const p of parts) {
					if (p.match(/^[а-яё]/) && healed.length > 0) {
						healed[healed.length - 1] += p;
					} else {
						healed.push(p);
					}
				}
				const cleanName = healed.join(' ');
				if (cleanName.split(' ').length >= 2 && cleanName.length > 5) {
					studentCandidates.push({
						idx,
						name: cleanName,
						gpa: gpaVal || 3.5
					});
				}
			}
		});

		// Determine extraction ordering mode: Case A (PDF parser inverted stream) vs Case B (Manual sequential paste)
		const firstStudentIdx = studentCandidates.length > 0 ? studentCandidates[0].idx : Infinity;
		const firstSpecIdx = specHeaders.length > 0 ? specHeaders[0].idx : Infinity;
		const mode =
			firstSpecIdx > firstStudentIdx ? 'headers_after_students' : 'headers_before_students';

		// Extract admission year from custom input or text if present (e.g. 2022 -> 22), fallback to 22
		let yearShort = '22';
		if (customYear && customYear.trim()) {
			const yTrimmed = customYear.trim();
			yearShort = yTrimmed.length === 4 ? yTrimmed.slice(2) : yTrimmed;
		} else {
			const yearMatch = rawText.match(/\b20(\d{2})\b/);
			if (yearMatch) yearShort = yearMatch[1];
		}

		// Education level defaults to СПО for all imported students
		const eduLevel = 'СПО';

		const students: { name: string; gpa: number; specialty: string; suggestedGroup: string }[] = [];
		const seenNames = new Set<string>();
		const baseGroupCounts = new Map<string, number>();

		studentCandidates.forEach((sc) => {
			if (seenNames.has(sc.name)) return;
			seenNames.add(sc.name);

			let currentSpecialty = 'Общий поток / Не определена';
			if (mode === 'headers_after_students') {
				// In PDF stream mode, the table rows precede the section headers
				const nextHeader = specHeaders.find((h) => h.idx > sc.idx);
				if (nextHeader) {
					currentSpecialty = nextHeader.text;
				} else if (specHeaders.length > 0) {
					currentSpecialty = specHeaders[specHeaders.length - 1].text;
				}
			} else {
				// In manual paste mode, the header precedes the rows
				const prevHeaders = specHeaders.filter((h) => h.idx < sc.idx);
				if (prevHeaders.length > 0) {
					currentSpecialty = prevHeaders[prevHeaders.length - 1].text;
				} else if (specHeaders.length > 0) {
					currentSpecialty = specHeaders[0].text;
				}
			}

			// Real-time dynamic abbreviation generation from actual specialty string
			const cleanSpec = currentSpecialty
				.replace(/[0-9.]+/g, '')
				.replace(/\([^)]*\)/g, '')
				.replace(/[-/\\,.:;]/g, ' ')
				.trim();

			const words = cleanSpec.split(/\s+/).filter((w) => w.length > 0);

			const abbr =
				words.length > 1
					? words.map((w) => (w.toLowerCase() === 'и' ? 'и' : w.charAt(0).toUpperCase())).join('')
					: words.length === 1
						? words[0].slice(0, 3).toUpperCase()
						: 'ГРУППА';

			const basePrefix = `${yearShort}-${eduLevel}-${abbr}`;
			const currentCount = (baseGroupCounts.get(basePrefix) || 0) + 1;
			baseGroupCounts.set(basePrefix, currentCount);

			// Group split logic: Max 25 students per sub-group
			const groupIndex = Math.ceil(currentCount / 25);
			const suffix = groupIndex.toString().padStart(2, '0');
			const suggestedGroup = `${basePrefix}-${suffix}`;

			students.push({
				name: sc.name,
				gpa: sc.gpa,
				specialty: currentSpecialty,
				suggestedGroup
			});
		});

		return {
			parsedStudents: students, // Return full contingent stream
			totalFound: students.length
		};
	},
	confirmImport: async ({ request }) => {
		const formData = await request.formData();
		const studentsJson = formData.get('students') as string;
		const targetGroup = formData.get('targetGroup') as string;
		const createGroup = formData.get('createGroup') as string;
		const enrollMode = (formData.get('enrollMode') as string) || 'no_group';

		if (!studentsJson) {
			return fail(400, { message: 'Неверные данные для импорта' });
		}

		const list = JSON.parse(studentsJson);
		const db = await getDb();
		const studentRepo = db.getRepository(Student);
		const groupRepo = db.getRepository(Group);

		const groupsToUpdate = new Set<string>();

		const currentYear = new Date().getFullYear();
		const currentMonth = new Date().getMonth();

		const getCourseForGroup = (grpName: string, suggestedGrp?: string): number => {
			const targetStr = grpName && grpName !== 'Без группы' ? grpName : suggestedGrp || '';
			const match = targetStr.match(/^(\d{2})-/);
			if (!match) return 1;
			const admYear = 2000 + parseInt(match[1], 10);
			let calc = currentYear - admYear;
			if (currentMonth >= 8) calc += 1;
			return Math.max(1, Math.min(5, calc || 1));
		};

		const newStudents = list.map(
			(s: { name: string; gpa: number; suggestedGroup?: string; specialty?: string }) => {
				let grp = 'Без группы';
				if (enrollMode === 'single_group') {
					grp = targetGroup || 'Без группы';
				} else if (enrollMode === 'auto_specialty') {
					grp = s.suggestedGroup || 'Без группы';
				}
				if (grp && grp !== 'Без группы') {
					groupsToUpdate.add(grp);
				}
				const courseNum = getCourseForGroup(grp, s.suggestedGroup);
				return studentRepo.create({
					name: s.name,
					group: grp,
					course: courseNum,
					email: '',
					phone: '',
					status: 'active',
					gpa: s.gpa || 3.5
				});
			}
		);

		// Ensure groups exist if requested
		if (createGroup === 'true') {
			for (const grpName of groupsToUpdate) {
				const existing = await groupRepo.findOneBy({ name: grpName });
				if (!existing) {
					const sample = list.find(
						(s: { name: string; gpa: number; suggestedGroup?: string; specialty?: string }) =>
							enrollMode === 'auto_specialty' ? s.suggestedGroup === grpName : true
					);
					const groupCourse = getCourseForGroup(grpName);
					const groupObj = groupRepo.create({
						name: grpName,
						course: groupCourse,
						studentsCount: 0,
						curator: 'Не назначен',
						specialty: sample?.specialty || 'Общая специальность'
					});
					await groupRepo.save(groupObj);
				}
			}
		}

		// Batch save in chunks of 300 to avoid blocking the SQLite connection pool
		const chunkSize = 300;
		for (let i = 0; i < newStudents.length; i += chunkSize) {
			await studentRepo.save(newStudents.slice(i, i + chunkSize));
		}

		// Update counts for all modified groups
		for (const grpName of groupsToUpdate) {
			const grp = await groupRepo.findOneBy({ name: grpName });
			if (grp) {
				grp.studentsCount = await studentRepo.countBy({ group: grpName });
				await groupRepo.save(grp);
			}
		}

		return { success: true, importedCount: newStudents.length };
	}
};
