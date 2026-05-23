import { AppError } from "../errors/AppError";
import { UserRole } from "../types/user";

const roles: UserRole[] = ["contributor", "maintainer"];

export const isNonEmptyString = (value: unknown): value is string => {
  return typeof value === "string" && value.trim().length > 0;
};

export const validateRole = (role: unknown): UserRole => {
  if (!roles.includes(role as UserRole)) {
    throw new AppError(400, "Role must be contributor or maintainer");
  }

  return role as UserRole;
};

export const validateEmail = (email: unknown): string => {
  if (!isNonEmptyString(email) || !email.includes("@")) {
    throw new AppError(400, "Valid email is required");
  }

  return email.trim().toLowerCase();
};
