import {
  UseInterceptors,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { plainToInstance, ClassConstructor } from 'class-transformer';

export function Serialize<T>(dto: ClassConstructor<T>) {
  return UseInterceptors(new SerializeInterceptor(dto));
}

// Custom interceptor to serialize responses
export class SerializeInterceptor<T> implements NestInterceptor<unknown, T> {
  constructor(private dto: ClassConstructor<T>) {}

  intercept(
    context: ExecutionContext,
    next: CallHandler<unknown>,
  ): Observable<T> | Promise<Observable<T>> {
    // running some code before a request is handled by the request handler
    // console.log('Running Sericalize Interceptor', context);

    // running some code after the request is handled by the request handler
    return next.handle().pipe(
      map((data: unknown) => {
        // convert the data(user entity instance) to an instance of UserDto
        return plainToInstance(this.dto, data, {
          excludeExtraneousValues: true, // only include properties with @Expose decorator
          enableCircularCheck: true, // prevent infinite loops from circular references
        });
      }),
    );
  }
}
