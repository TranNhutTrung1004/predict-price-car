import { CanActivate, ExecutionContext } from '@nestjs/common';
import { Observable } from 'rxjs';

// Auth guard to protect routes that require authentication
export class AuthGuard implements CanActivate {
  // Check if the request is authenticated
  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const request = context.switchToHttp().getRequest();

    return request.session.userId;
  }
}
