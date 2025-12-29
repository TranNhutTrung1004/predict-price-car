import {
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Injectable,
} from '@nestjs/common';

import { UsersService } from '../users.service';

// Interceptor to attach the current user to the request object
@Injectable()
export class UserInterceptor implements NestInterceptor {
  constructor(private usersService: UsersService) {}

  async intercept(context: ExecutionContext, next: CallHandler<any>) {
    // Get the request object from the execution context
    const request = context.switchToHttp().getRequest();
    const userId = request.session.userId || {};

    // If a userId exists in the session, fetch the user and attach to request
    if (userId) {
      const user = await this.usersService.findUserById(userId);
      request.currentUser = user;
    }

    // Proceed to the next handler
    return next.handle();
  }
}
