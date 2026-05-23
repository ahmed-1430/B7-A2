import { Request, Response } from "express";
import { AppError } from "../../errors/AppError";
import { sendResponse } from "../../utils/sendResponse";
import {
  createIssue,
  deleteIssue,
  getIssueById,
  getIssues,
  updateIssue,
} from "./issue.service";

const getUser = (req: Request) => {
  if (!req.user) {
    throw new AppError(401, "Unauthorized access");
  }

  return req.user;
};

const getIssueId = (req: Request): string => {
  const issueId = req.params.id;

  if (typeof issueId !== "string") {
    throw new AppError(400, "Invalid issue id");
  }

  return issueId;
};

export const createIssueController = async (
  req: Request,
  res: Response
): Promise<void> => {
  const issue = await createIssue(req.body, getUser(req));
  sendResponse(res, 201, "Issue created successfully", issue);
};

export const getIssuesController = async (
  req: Request,
  res: Response
): Promise<void> => {
  const issues = await getIssues(req.query);
  sendResponse(res, 200, "Issues retrieved successfully", issues);
};

export const getIssueController = async (
  req: Request,
  res: Response
): Promise<void> => {
  const issue = await getIssueById(getIssueId(req));
  sendResponse(res, 200, "Issue retrieved successfully", issue);
};

export const updateIssueController = async (
  req: Request,
  res: Response
): Promise<void> => {
  const issue = await updateIssue(getIssueId(req), req.body, getUser(req));
  sendResponse(res, 200, "Issue updated successfully", issue);
};

export const deleteIssueController = async (
  req: Request,
  res: Response
): Promise<void> => {
  const issue = await deleteIssue(getIssueId(req), getUser(req));
  sendResponse(res, 200, "Issue deleted successfully", issue);
};
