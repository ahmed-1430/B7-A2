import { RequestHandler } from "express";
import { AppError } from "../errors/AppError";
import { UserRole } from "../types/user";

export const roleGuard = (...roles: UserRole[]): RequestHandler => {
  return (req, res, next) => {
    if (!req.user) {
      throw new AppError(401, "Unauthorized access");
    }

    if (!roles.includes(req.user.role)) {
      throw new AppError(403, "Forbidden access");
    }

    next();
  };
};
