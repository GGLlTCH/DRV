import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity()
export class Application {
	@PrimaryGeneratedColumn('uuid')
	id!: string;

	@Column()
	student!: string;

	@Column()
	group!: string;

	@Column()
	type!: string;

	@Column()
	date!: string;

	@Column({
		type: 'simple-enum',
		enum: ['new', 'in_progress', 'approved', 'rejected'],
		default: 'new'
	})
	status!: string;
}
