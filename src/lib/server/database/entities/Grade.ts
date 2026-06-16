import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity()
export class Grade {
	@PrimaryGeneratedColumn('uuid')
	id!: string;

	@Column()
	studentId!: string;

	@Column()
	subject!: string;

	@Column()
	grade!: number;

	@Column({ default: 1 })
	semester!: number;

	@Column({ default: 'exam' })
	type!: string;

	@Column({ default: () => 'CURRENT_DATE' })
	date!: string;
}
