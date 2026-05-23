export type UserRole = "contributor" | "maintainer";

export type User = {
  id: number;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  created_at: Date;
  updated_at: Date;
};

export type PublicUser = Omit<User, "password">;

export type JwtUserPayload = {
  id: number;
  name: string;
  role: UserRole;
};
