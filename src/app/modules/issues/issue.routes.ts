import { Router } from "express";
import { auth } from "../../middleware/auth";
import { roleGuard } from "../../middleware/roleGuard";
import { asyncHandler } from "../../utils/asyncHandler";
import {
  createIssueController,
  deleteIssueController,
  getIssueController,
  getIssuesController,
  updateIssueController,
} from "./issue.controller";

const router = Router();

router.post("/", auth, asyncHandler(createIssueController));
router.get("/", auth, asyncHandler(getIssuesController));
router.get("/:id", auth, asyncHandler(getIssueController));
router.patch("/:id", auth, asyncHandler(updateIssueController));
router.delete(
  "/:id",
  auth,
  roleGuard("maintainer"),
  asyncHandler(deleteIssueController)
);

export const issueRoutes = router;
