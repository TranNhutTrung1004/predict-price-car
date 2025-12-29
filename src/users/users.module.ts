import { Module, MiddlewareConsumer } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { APP_INTERCEPTOR } from '@nestjs/core';

// user-related imports
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { User } from './user.entity';
// auth service import
import { AuthService } from './auth.service';
// interceptor import
import { UserInterceptor } from './interceptors/user.interceptor';
// middleware import
import { CurrentUserMiddleware } from './middlewares/current-user.middleware';

@Module({
  imports: [TypeOrmModule.forFeature([User])], // Register User entity with TypeORM
  providers: [
    UsersService,
    AuthService,
    // Register the UserInterceptor as a global interceptor
    {
      provide: APP_INTERCEPTOR,
      useClass: UserInterceptor,
    },
  ],
  controllers: [UsersController],
})
export class UsersModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(CurrentUserMiddleware).forRoutes('*');
  }
}
