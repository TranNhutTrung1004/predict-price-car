import { CanActivate, ExecutionContext } from '@nestjs/common';

// Guard to authorize only admin users
export class AdminGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();

    if (!request.currentUser) {
      return false;
    }

    return request.currentUser.isAdmin;
  }
}
