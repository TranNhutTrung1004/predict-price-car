import { Test, TestingModule } from '@nestjs/testing';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { AuthService } from './auth.service';
import { User } from './user.entity';
import { NotFoundException } from '@nestjs/common';

describe('UsersController', () => {
  let controller: UsersController;
  let fakeUsersService: Partial<UsersService>;
  let fakeAuthService: Partial<AuthService>;

  beforeEach(async () => {
    fakeUsersService = {
      findUserById: (id: number) => {
        return Promise.resolve({
          id,
          email: 'test@example.com',
          password: 'hashedpassword',
        } as User);
      },
      findUsersByEmail: (email: string) => {
        return Promise.resolve([
          { id: 1, email, password: 'hashedpassword' } as User,
        ]);
      },
      createUser: jest.fn(),
      updateUser: jest.fn(),
      removeUser: jest.fn(),
    };

    fakeAuthService = {
      signUp: jest.fn(),
      signIn: (email: string, password: string) => {
        return Promise.resolve({ id: 1, email, password } as User);
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      // Mock các services mà controller cần
      providers: [
        {
          provide: UsersService,
          useValue: fakeUsersService,
        },
        {
          provide: AuthService,
          useValue: fakeAuthService,
        },
      ],
    }).compile();

    controller = module.get<UsersController>(UsersController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('findUserById returns a user', async () => {
    const user = await controller.findUserById('1');
    expect(user).toBeDefined();
    expect(user.id).toEqual(1);
  });

  it('findUsersById throws NotFoundException for invalid ID', async () => {
    fakeUsersService.findUserById = () => null;

    await expect(controller.findUserById('abc')).rejects.toThrow(
      NotFoundException,
    );
  });

  it('SignIn sets session userId', async () => {
    const session = { userId: null };
    const user = await controller.loginUser(
      { email: 'test@example.com', password: 'password' },
      session,
    );
    expect(user.id).toEqual(1);
    expect(session['userId']).toEqual(1);
  });
});
