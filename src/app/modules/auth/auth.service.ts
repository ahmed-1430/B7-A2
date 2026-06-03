import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { QueryResult } from "pg";
import { env } from "../../config/env";
import { pool } from "../../config/db";
import { AppError } from "../../errors/AppError";
import { JwtUserPayload, PublicUser, User, UserRole } from "../../types/user";
import { validateEmail, validateRole, isNonEmptyString } from "../../utils/validators";
import { AuthResponse } from "./auth.types";

type SignupInput = {
  name?: unknown;
  email?: unknown;
  password?: unknown;
  role?: unknown;
};

type LoginInput = {
  email?: unknown;
  password?: unknown;
};

const makePublicUser = (user: User): PublicUser => {
  const { password, ...publicUser } = user;
  return publicUser;
};

const makeToken = (user: PublicUser): string => {
  if (!env.jwtSecret) {
    throw new AppError(500, "JWT secret is missing");
  }

  const payload: JwtUserPayload = {
    id: user.id,
    name: user.name,
    role: user.role,
  };

  return jwt.sign(payload, env.jwtSecret, { expiresIn: "7d" });
};

const findUserByEmail = async (email: string): Promise<User | null> => {
  const result: QueryResult<User> = await pool.query(
    "SELECT * FROM users WHERE email = $1",
    [email]
  );

  return result.rows[0] || null;
};

export const signupUser = async (payload: SignupInput): Promise<AuthResponse> => {
  if (!isNonEmptyString(payload.name)) {
    throw new AppError(400, "Name is required");
  }

  if (!isNonEmptyString(payload.password) || payload.password.length < 6) {
    throw new AppError(400, "Password must be at least 6 characters");
  }

  const email = validateEmail(payload.email);
  const role: UserRole =
    payload.role === undefined ? "contributor" : validateRole(payload.role);
  const existingUser = await findUserByEmail(email);

  if (existingUser) {
    throw new AppError(409, "Email already exists");
  }

  const hashedPassword = await bcrypt.hash(payload.password, 10);

  const result: QueryResult<User> = await pool.query(
    `INSERT INTO users (name, email, password, role)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [payload.name.trim(), email, hashedPassword, role]
  );

  const user = makePublicUser(result.rows[0]);

  return {
    user,
    token: makeToken(user),
  };
};

export const loginUser = async (payload: LoginInput): Promise<AuthResponse> => {
  if (!isNonEmptyString(payload.password)) {
    throw new AppError(400, "Password is required");
  }

  const email = validateEmail(payload.email);
  const user = await findUserByEmail(email);

  if (!user) {
    throw new AppError(401, "Invalid email or password");
  }

  const isPasswordMatched = await bcrypt.compare(payload.password, user.password);

  if (!isPasswordMatched) {
    throw new AppError(401, "Invalid email or password");
  }

  const publicUser = makePublicUser(user);

  return {
    user: publicUser,
    token: makeToken(publicUser),
  };
};
