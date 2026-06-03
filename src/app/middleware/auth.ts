import { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { AppError } from "../errors/AppError";
import { JwtUserPayload, UserRole } from "../types/user";

const isJwtUserPayload = (payload: unknown): payload is JwtUserPayload => {
  if (typeof payload !== "object" || payload === null) {
    return false;
  }

  const user = payload as Record<string, unknown>;
  const role = user.role as UserRole;

  return (
    typeof user.id === "number" &&
    typeof user.name === "string" &&
    (role === "contributor" || role === "maintainer")
  );
};

export const auth: RequestHandler = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    throw new AppError(401, "Unauthorized access");
  }

  if (!env.jwtSecret) {
    throw new AppError(500, "JWT secret is missing");
  }

  const token = authHeader.startsWith("Bearer ")
    ? authHeader.split(" ")[1]
    : authHeader;

  try {
    const decoded = jwt.verify(token, env.jwtSecret);

    if (!isJwtUserPayload(decoded)) {
      throw new AppError(401, "Invalid token");
    }

    req.user = decoded;
    next();
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }

    throw new AppError(401, "Invalid token");
  }
};
