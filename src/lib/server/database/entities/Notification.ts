import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity()
export class Notification {
	@PrimaryGeneratedColumn('uuid')
	id!: string;

	@Column()
	title!: string;

	@Column()
	message!: string;

	@Column()
	time!: string;

	@Column({
		type: 'simple-enum',
		enum: ['info', 'warning', 'success', 'error'],
		default: 'info'
	})
	type!: string;

	@Column({ default: false })
	read!: boolean;
}
