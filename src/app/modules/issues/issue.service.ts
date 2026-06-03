import { QueryResult } from "pg";
import { pool } from "../../config/db";
import { AppError } from "../../errors/AppError";
import { Issue, IssueStatus, IssueType } from "../../types/issue";
import { JwtUserPayload, UserRole } from "../../types/user";
import {
  isNonEmptyString,
  validateIssueDescription,
  validateIssueStatus,
  validateIssueTitle,
  validateIssueType,
} from "../../utils/validators";

type CreateIssueInput = {
  title?: unknown;
  description?: unknown;
  type?: unknown;
};

type UpdateIssueInput = {
  title?: unknown;
  description?: unknown;
  type?: unknown;
  status?: unknown;
};

type ListIssueQuery = {
  status?: unknown;
  type?: unknown;
  sort?: unknown;
  sortBy?: unknown;
  sortOrder?: unknown;
};

type SortBy = "created_at" | "updated_at" | "title" | "status";
type SortOrder = "ASC" | "DESC";
type Reporter = {
  id: number;
  name: string;
  email: string;
  role: UserRole;
};

export type IssueWithReporter = Issue & {
  reporter: Reporter;
};

const sortFields: SortBy[] = ["created_at", "updated_at", "title", "status"];

const findIssueById = async (id: number): Promise<Issue> => {
  const result: QueryResult<Issue> = await pool.query(
    "SELECT * FROM issues WHERE id = $1",
    [id]
  );

  const issue = result.rows[0];

  if (!issue) {
    throw new AppError(404, "Issue not found");
  }

  return issue;
};

const parseIssueId = (id: string): number => {
  const issueId = Number(id);

  if (!Number.isInteger(issueId) || issueId <= 0) {
    throw new AppError(400, "Invalid issue id");
  }

  return issueId;
};

const getSortBy = (value: unknown): SortBy => {
  if (!isNonEmptyString(value)) {
    return "created_at";
  }

  if (!sortFields.includes(value as SortBy)) {
    throw new AppError(400, "Invalid sortBy field");
  }

  return value as SortBy;
};

const getSortOrder = (value: unknown): SortOrder => {
  if (!isNonEmptyString(value)) {
    return "DESC";
  }

  const upperValue = value.toUpperCase();

  if (upperValue !== "ASC" && upperValue !== "DESC") {
    throw new AppError(400, "sortOrder must be asc or desc");
  }

  return upperValue;
};

const getSort = (query: ListIssueQuery): { sortBy: SortBy; sortOrder: SortOrder } => {
  if (isNonEmptyString(query.sort)) {
    if (query.sort === "newest") {
      return { sortBy: "created_at", sortOrder: "DESC" };
    }

    if (query.sort === "oldest") {
      return { sortBy: "created_at", sortOrder: "ASC" };
    }

    throw new AppError(400, "Sort must be newest or oldest");
  }

  return {
    sortBy: getSortBy(query.sortBy),
    sortOrder: getSortOrder(query.sortOrder),
  };
};

const getReporterMap = async (
  reporterIds: number[]
): Promise<Map<number, Reporter>> => {
  const uniqueIds = [...new Set(reporterIds)];

  if (!uniqueIds.length) {
    return new Map();
  }

  const result: QueryResult<Reporter> = await pool.query(
    "SELECT id, name, email, role FROM users WHERE id = ANY($1::int[])",
    [uniqueIds]
  );

  return new Map(result.rows.map((reporter) => [reporter.id, reporter]));
};

const attachReporters = async (issues: Issue[]): Promise<IssueWithReporter[]> => {
  const reporterMap = await getReporterMap(
    issues.map((issue) => issue.reporter_id)
  );

  return issues.map((issue) => {
    const reporter = reporterMap.get(issue.reporter_id);

    if (!reporter) {
      throw new AppError(500, "Issue reporter not found");
    }

    return {
      ...issue,
      reporter,
    };
  });
};

export const createIssue = async (
  payload: CreateIssueInput,
  user: JwtUserPayload
): Promise<Issue> => {
  const title = validateIssueTitle(payload.title);
  const description = validateIssueDescription(payload.description);
  const type = validateIssueType(payload.type);

  const result: QueryResult<Issue> = await pool.query(
    `INSERT INTO issues (title, description, type, reporter_id)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [title, description, type, user.id]
  );

  return result.rows[0];
};

export const getIssues = async (
  query: ListIssueQuery
): Promise<IssueWithReporter[]> => {
  const conditions: string[] = [];
  const values: (IssueStatus | IssueType)[] = [];

  if (query.status !== undefined) {
    values.push(validateIssueStatus(query.status));
    conditions.push(`status = $${values.length}`);
  }

  if (query.type !== undefined) {
    values.push(validateIssueType(query.type));
    conditions.push(`type = $${values.length}`);
  }

  const { sortBy, sortOrder } = getSort(query);
  const whereClause = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

  const result: QueryResult<Issue> = await pool.query(
    `SELECT * FROM issues ${whereClause} ORDER BY ${sortBy} ${sortOrder}`,
    values
  );

  return attachReporters(result.rows);
};

export const getIssueById = async (id: string): Promise<IssueWithReporter> => {
  const issue = await findIssueById(parseIssueId(id));
  const issues = await attachReporters([issue]);

  return issues[0];
};

export const updateIssue = async (
  id: string,
  payload: UpdateIssueInput,
  user: JwtUserPayload
): Promise<Issue> => {
  const issueId = parseIssueId(id);
  const existingIssue = await findIssueById(issueId);
  const updateKeys: (keyof UpdateIssueInput)[] = [
    "title",
    "description",
    "type",
    "status",
  ];
  const hasUpdateValue = updateKeys.some((key) => payload[key] !== undefined);

  if (!hasUpdateValue) {
    throw new AppError(400, "No update data provided");
  }

  if (user.role === "contributor") {
    const isOwner = existingIssue.reporter_id === user.id;

    if (!isOwner || existingIssue.status !== "open") {
      throw new AppError(403, "Forbidden access");
    }
  }

  const title =
    payload.title === undefined
      ? existingIssue.title
      : validateIssueTitle(payload.title);
  const description =
    payload.description === undefined
      ? existingIssue.description
      : validateIssueDescription(payload.description);
  const type =
    payload.type === undefined ? existingIssue.type : validateIssueType(payload.type);
  const status =
    payload.status === undefined
      ? existingIssue.status
      : validateIssueStatus(payload.status);

  const result: QueryResult<Issue> = await pool.query(
    `UPDATE issues
     SET title = $1, description = $2, type = $3, status = $4, updated_at = CURRENT_TIMESTAMP
     WHERE id = $5
     RETURNING *`,
    [title, description, type, status, issueId]
  );

  return result.rows[0];
};

export const deleteIssue = async (
  id: string,
  user: JwtUserPayload
): Promise<Issue> => {
  if (user.role !== "maintainer") {
    throw new AppError(403, "Forbidden access");
  }

  const issueId = parseIssueId(id);
  await findIssueById(issueId);

  const result: QueryResult<Issue> = await pool.query(
    "DELETE FROM issues WHERE id = $1 RETURNING *",
    [issueId]
  );

  return result.rows[0];
};
