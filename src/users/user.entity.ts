import {
  AfterInsert,
  AfterUpdate,
  AfterRemove,
  Entity,
  Column,
  PrimaryGeneratedColumn,
  OneToMany,
} from 'typeorm';

import { Report } from '../reports/report.entity';

// Define the User entity for the database
@Entity()
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @OneToMany(() => Report, (report) => report.userId)
  reports: Report[];

  @Column()
  email: string;

  @Column()
  // @Exclude() // Exclude the password field when transforming the entity to plain object
  password: string;

  // Hooks is features provided by TypeORM to run specific code when certain events occur on the entity
  // Hook that runs after a new user is inserted into the database
  @AfterInsert()
  logInsert() {
    console.log(`A new user has been inserted with id: ${this.id}`);
  }

  // Hook that runs after a user is updated in the database
  @AfterUpdate()
  logUpdate() {
    console.log(`User with id: ${this.id} has been updated`);
  }

  // Hook that runs after a user is removed from the database
  @AfterRemove()
  logRemove() {
    console.log(`User with id: ${this.id} has been removed`);
  }
}
