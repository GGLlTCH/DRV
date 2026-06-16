import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity()
export class Attendance {
	@PrimaryGeneratedColumn('uuid')
	id!: string;

	@Column()
	studentId!: string;

	@Column()
	subject!: string;

	@Column()
	date!: string; // YYYY-MM-DD

	@Column({ default: 'present' })
	status!: string; // present, absent, excused

	@Column({ nullable: true })
	group!: string;
}
