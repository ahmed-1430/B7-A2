import { AppError } from "../errors/AppError";
import { IssueStatus, IssueType } from "../types/issue";
import { UserRole } from "../types/user";

const roles: UserRole[] = ["contributor", "maintainer"];
const issueTypes: IssueType[] = ["bug", "feature_request"];
const issueStatuses: IssueStatus[] = ["open", "in_progress", "resolved"];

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

export const validateIssueType = (type: unknown): IssueType => {
  if (!issueTypes.includes(type as IssueType)) {
    throw new AppError(400, "Type must be bug or feature_request");
  }

  return type as IssueType;
};

export const validateIssueStatus = (status: unknown): IssueStatus => {
  if (!issueStatuses.includes(status as IssueStatus)) {
    throw new AppError(400, "Status must be open, in_progress, or resolved");
  }

  return status as IssueStatus;
};

export const validateIssueTitle = (title: unknown): string => {
  if (!isNonEmptyString(title)) {
    throw new AppError(400, "Title is required");
  }

  if (title.trim().length > 150) {
    throw new AppError(400, "Title cannot be more than 150 characters");
  }

  return title.trim();
};

export const validateIssueDescription = (description: unknown): string => {
  if (!isNonEmptyString(description) || description.trim().length < 20) {
    throw new AppError(400, "Description must be at least 20 characters");
  }

  return description.trim();
};
