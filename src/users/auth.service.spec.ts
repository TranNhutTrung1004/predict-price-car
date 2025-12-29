import { UsersService } from './users.service';
import { AuthService } from './auth.service';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { User } from './user.entity';

// Test suite for AuthService
describe('AuthService', () => {
  let service: AuthService;
  let fakeUsersService: Partial<UsersService>;

  // Set up the testing module before each test
  beforeEach(async () => {
    const users: User[] = [];

    // Create a fake copy of the users service
    fakeUsersService = {
      findUsersByEmail: (email: string) => {
        const filteredUsers = users.filter((user) => email === user.email);
        return Promise.resolve(filteredUsers);
      },
      createUser: (email: string, password: string) => {
        const user = { id: users.length, email, password } as User;
        users.push(user);
        return Promise.resolve(user);
      },
    };

    // Create the testing module and provide the fake users service
    const module = await Test.createTestingModule({
      providers: [
        AuthService,
        // Provide the fake users service
        {
          provide: UsersService, // token
          useValue: fakeUsersService, // use the fake service
        },
        // Mock the User repository
        {
          provide: getRepositoryToken(User),
          useValue: {},
        },
      ],
    }).compile(); // compile the module

    service = module.get(AuthService);
  });

  // Test to ensure the service is defined
  it('can create an instance of auth service', () => {
    // Check that the service is defined
    expect(service).toBeDefined();
  });

  // Test user registration with salted and hashed password
  it('creates a new user with a salted and hashed password', async () => {
    const user = await service.signUp('test@example.com', 'trd');

    // Check that the password is not stored in plain text
    expect(user.password).not.toEqual('trd');

    // Check that the password is salted and hashed
    const [salt, hash] = user.password.split('.');
    expect(salt).toBeDefined();
    expect(hash).toBeDefined();
  });

  // Test error handling for duplicate email registration
  it('throws an error if user signs up with email that is in use', async () => {
    // create a user
    const user = await fakeUsersService.createUser!(
      'test@example.com',
      'trung123',
    );

    await expect(service.signUp(user.email, user.password)).rejects.toThrow();
  });

  // Test user sign-in with an unused email
  it('throws if signin is called with an unused email', async () => {
    await service.signUp('test@example.com', 'trung123');

    await expect(
      service.signIn('unused@example.com', 'trung123'),
    ).rejects.toThrow();
  });

  // Test user sign-in with invalid password
  it('throws if an invalid password is provided', async () => {
    await service.signUp('test@example.com', 'trung123');

    await expect(
      service.signIn('test@example.com', 'wrongpassword'),
    ).rejects.toThrow();
  });

  // Test user sign-in with correct password
  it('return a user if correct password is provided', async () => {
    // Get a salt and hash a password for testing
    const user = await service.signUp('test@example.com', 'trung123');

    const userSignIn = await service.signIn(user.email, 'trung123');
    expect(userSignIn).toBeDefined();
  });
});
