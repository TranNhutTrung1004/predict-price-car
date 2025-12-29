import { Injectable, NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './user.entity';

@Injectable()
export class UsersService {
  // dependency injection of the User repository
  constructor(
    @InjectRepository(User) // Injecting the User repository
    private repo: Repository<User>, // Repository<User> is used to interact with the User database table
  ) {}

  // Method to create a new user
  createUser(email: string, password: string) {
    // Creating a new User instance
    const user = this.repo.create({ email, password });

    // Saving the new User instance to the database
    return this.repo.save(user);
  }

  // Method to find a user by ID
  findUserById(id: number) {
    if (!id) {
      return null;
    }
    return this.repo.findOne({ where: { id } });
  }

  // Method to find users by email
  findUsersByEmail(email: string) {
    return this.repo.find({ where: { email } });
  }

  // Method to update a user by ID
  async updateUser(id: number, attrs: Partial<User>) {
    const user = await this.repo.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Merge the existing user with the new attributes
    Object.assign(user, attrs);
    return this.repo.save(user);
  }

  // Method to remove a user by ID
  async removeUser(id: number) {
    const user = await this.repo.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    return this.repo.remove(user);
  }
}
