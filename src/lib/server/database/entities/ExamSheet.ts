import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity()
export class ExamSheet {
	@PrimaryGeneratedColumn('uuid')
	id!: string;

	@Column()
	studentId!: string;

	@Column()
	studentName!: string;

	@Column()
	group!: string;

	@Column()
	subject!: string;

	@Column()
	teacher!: string;

	@Column()
	type!: string; // 'exam', 'credit'

	@Column()
	issueDate!: string;

	@Column()
	expiryDate!: string;

	@Column({ default: 'issued' })
	status!: string; // 'issued', 'closed', 'expired'

	@Column({ nullable: true })
	grade?: number;
}
