import { UserModel } from '../../models/User.js';

// Only Mongoose queries live here — no business logic, no request/reply objects.
export const usersRepository = {
  // Look up a user by email (also used to catch duplicate signups).
  findByEmail(email: string) {
    return UserModel.findOne({ email });
  },

  // Insert a new user document and return the saved document (with its _id).
  create(data: { name: string; email: string; password: string }) {
    return UserModel.create(data);
  },

  // Find by id while excluding the password field from the result.
  findById(id: string) {
    return UserModel.findById(id).select('-password');
  },
};
