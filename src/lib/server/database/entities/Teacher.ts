import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity()
export class Teacher {
	@PrimaryGeneratedColumn('uuid')
	id!: string;

	@Column()
	name!: string;

	@Column()
	department!: string;

	@Column('simple-array')
	subjects!: string[];

	@Column()
	email!: string;

	@Column()
	phone!: string;

	@Column()
	degree!: string;
}
