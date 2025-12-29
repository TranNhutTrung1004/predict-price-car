import { Expose } from 'class-transformer';

// Data Transfer Object (DTO) for User entity
// Control what data is exposed when sending responses
export class UserDto {
  // Expose the id field when transforming the entity to plain object
  @Expose()
  id: number;

  @Expose()
  email: string;
}
