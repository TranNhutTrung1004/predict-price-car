import { User } from '../users/user.entity';

// Extending Express Request interface to include currentUser property
declare global {
  namespace Express {
    interface Request {
      currentUser?: User;
    }
  }
}
