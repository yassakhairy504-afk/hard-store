import type { IUser } from "../globalTypes/globalTypes.js";
import { generateToken } from "../utils/token/token.js";
import { config } from "dotenv";

config({ path: "../config/.env", quiet: true });

export const generateAccessToken = (user: IUser, expiresIn: any) => {
  return generateToken(
    {
      id: user._id,
      role: user.role,
      type: "access",
    },
    process.env.JWT_ACCESS_SECRET as string,
    { expiresIn }
  );
};
export const generateRefreshToken = (user: IUser) => {
  return generateToken(
    {
      id: user._id,
      role: user.role,
      type: "refresh",
    },
    process.env.JWT_REFRESH_SECRET as string,
    { expiresIn: "30d" }
  );
};
