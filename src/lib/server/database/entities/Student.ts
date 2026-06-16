import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity()
export class Student {
	@PrimaryGeneratedColumn('uuid')
	id!: string;

	@Column()
	name!: string;

	@Column()
	group!: string;

	@Column()
	course!: number;

	@Column()
	email!: string;

	@Column()
	phone!: string;

	@Column({
		type: 'simple-enum',
		enum: ['active', 'academic_leave', 'expelled'],
		default: 'active'
	})
	status!: string;

	@Column('float')
	gpa!: number;
}
