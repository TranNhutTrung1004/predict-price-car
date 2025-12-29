import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { randomBytes, scrypt as _scrypt } from 'crypto';
import { promisify } from 'util';

// Promisify scrypt for easier async/await usage
const scrypt = promisify(_scrypt);

// AuthService handles authentication-related operations
@Injectable()
export class AuthService {
  constructor(private readonly usersService: UsersService) {}

  // User registration method
  async signUp(email: string, password: string) {
    // check if user with given email exists
    const user = await this.usersService.findUsersByEmail(email);
    if (user.length > 0) {
      throw new BadRequestException('Email is exist');
    }

    // hash the password
    // generate a salt
    const salt = randomBytes(8).toString('hex');

    // hash the password with the salt
    const hash = (await scrypt(password, salt, 32)) as Buffer;

    // combine the salt and hash for storage
    const result = salt + '.' + hash.toString('hex');

    // create the user with the hashed password
    const newUser = await this.usersService.createUser(email, result);

    return newUser;
  }

  // User sign-in method
  async signIn(email: string, password: string) {
    // find and check user by email
    const user = await this.usersService.findUsersByEmail(email);
    if (user.length === 0) {
      throw new NotFoundException('User not found');
    }

    // get the stored salt and hash
    const [salt, hashed] = user[0].password.split('.');

    // hash the provided password with the stored salt
    const hash = (await scrypt(password, salt, 32)) as Buffer;

    // compare the hashes
    if (hashed !== hash.toString('hex')) {
      throw new BadRequestException('Invalid password');
    }
    return user[0];
  }
}
