// nest imports
import {
  Body,
  Controller,
  Post,
  Get,
  Param,
  Query,
  Delete,
  Patch,
  Session,
  // ClassSerializerInterceptor,
  NotFoundException,
  UseGuards,
} from '@nestjs/common';

// dto imports
import { CreateUsersDto } from './dtos/create-users.dto';
import { UpdateUsersDto } from './dtos/update-users.dto';
import { UserDto } from './dtos/user.dtb';

// service imports
import { UsersService } from './users.service';
import { AuthService } from './auth.service';

// entity import
import { User } from './user.entity';

// decorator import
import { CurrentUser } from './decorators/current-user.decorator';

// interceptor import - S\u1eed d\u1ee5ng relative path thay v\u00ec src alias \u0111\u1ec3 t\u01b0\u01a1ng th\u00edch v\u1edbi Jest
import { Serialize } from '../interceptors/serialize.interceptor';

// guard import - S\u1eed d\u1ee5ng relative path thay v\u00ec src alias \u0111\u1ec3 t\u01b0\u01a1ng th\u00edch v\u1edbi Jest
import { AuthGuard } from '../guards/auth.guard';

// controller user routes
@Controller('auth')
// Apply serialization interceptor to all routes in this controller
@Serialize(UserDto)
export class UsersController {
  // Dependency injection of the UsersService and AuthService
  constructor(
    private userService: UsersService,
    private authService: AuthService,
  ) {}

  // Handle request to get the currently authenticated user
  @Post('whoAmI')
  @UseGuards(AuthGuard)
  whoAmI(@CurrentUser() user: User) {
    return user;
  }

  // Handle user sign-out
  @Post('signOut')
  signOut(@Session() session: object) {
    session['userId'] = null;
  }

  // Handle user registration
  @Post('register')
  CreateUser(@Body() user: CreateUsersDto) {
    return this.authService.signUp(user.email, user.password);
  }

  // Handle user login
  @Post('login')
  async loginUser(@Body() user: CreateUsersDto, @Session() session: object) {
    const userConnect = await this.authService.signIn(
      user.email,
      user.password,
    );
    session['userId'] = userConnect.id;
    return userConnect;
  }

  // Handle fetching a user by ID
  // @UseInterceptors(ClassSerializerInterceptor)
  // @UseInterceptors(new SerializeInterceptor(UserDto))
  @Get('/:id')
  async findUserById(@Param('id') id: string) {
    const userId = parseInt(id);

    const user = await this.userService.findUserById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  // Handle fetching users by email
  @Get()
  findUsersByEmail(@Query('email') email: string) {
    return this.userService.findUsersByEmail(email);
  }

  // Handle deleting a user by ID
  @Delete('/:id')
  removeUser(@Param('id') id: string) {
    return this.userService.removeUser(parseInt(id));
  }

  // Handle updating a user by ID
  @Patch('/:id')
  updateUser(@Param('id') id: string, @Body() body: UpdateUsersDto) {
    return this.userService.updateUser(parseInt(id), body);
  }
}
