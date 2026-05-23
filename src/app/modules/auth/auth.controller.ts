import { Request, Response } from "express";
import { sendResponse } from "../../utils/sendResponse";
import { loginUser, signupUser } from "./auth.service";

export const signup = async (req: Request, res: Response): Promise<void> => {
  const result = await signupUser(req.body);
  sendResponse(res, 201, "User registered successfully", result);
};

export const login = async (req: Request, res: Response): Promise<void> => {
  const result = await loginUser(req.body);
  sendResponse(res, 200, "User logged in successfully", result);
};
