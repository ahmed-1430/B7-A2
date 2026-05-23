import { PublicUser } from "../../types/user";

export type AuthResponse = {
  user: PublicUser;
  token: string;
};
