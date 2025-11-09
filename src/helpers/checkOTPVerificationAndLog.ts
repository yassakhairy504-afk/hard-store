import type { NextFunction, Request } from "express";
import { ApiError } from "../middlewares/error.handler.middleware.js";
import { compare } from "../utils/hashing/hash.js";
import type { IUser } from "../globalTypes/globalTypes.js";

const checkOTPVerificationAndLog = (
  user: IUser,
  req: Request,
  next: NextFunction,
  otp: string
): boolean => {
  if (!user.OTP) {
    next(new ApiError("OTP not found", 400));
    return false;
  }

  const compareOTP = compare(otp, user.OTP.code);

  if (!compareOTP) {
    next(new ApiError("Invalid OTP", 400));
    return false;
  }

  if (user.OTP.expiresIn.getTime() < Date.now()) {
    next(new ApiError("OTP expired", 400));
    return false;
  }

  if (user.OTP.lastSentCount == 5) {
    next(new ApiError("OTP limit reached", 429));
    return false;
  }

  return true;
};

export default checkOTPVerificationAndLog;
