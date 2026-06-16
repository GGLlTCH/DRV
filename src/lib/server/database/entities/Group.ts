import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity()
export class Group {
	@PrimaryGeneratedColumn('uuid')
	id!: string;

	@Column()
	name!: string;

	@Column()
	course!: number;

	@Column()
	studentsCount!: number;

	@Column()
	curator!: string;

	@Column()
	specialty!: string;
}
