import bcrypt from 'bcrypt';

// Turn a plain-text password into a salted hash before saving it to MongoDB.
// Never store the original password in the database.
export const hashPassword = (password: string): Promise<string> =>
  bcrypt.hash(password, 10);

// Check a plain-text password against the stored hash (true if they match).
export const comparePassword = (plain: string, hashed: string): Promise<boolean> =>
  bcrypt.compare(plain, hashed);
