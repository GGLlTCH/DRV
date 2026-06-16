import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity()
export class Schedule {
	@PrimaryGeneratedColumn('uuid')
	id!: string;

	@Column()
	day!: string;

	@Column()
	time!: string;

	@Column()
	subject!: string;

	@Column()
	type!: string;

	@Column()
	teacher!: string;

	@Column()
	room!: string;

	@Column()
	group!: string;
}
