import express from "express";
import { emailEmitter } from "./emailEvent.js";
import getUser from "../../helpers/getUser.js";
import { ApiError } from "../../middlewares/error.handler.middleware.js";

const otpRateLimits: Record<
  number,
  { minutes: number; lastSentCount: number }
> = {
  2: { minutes: 1, lastSentCount: 1 },
  4: { minutes: 3, lastSentCount: 3 },
  6: { minutes: 120, lastSentCount: 5 },
};

const resendOtp = async (
  req: express.Request,
  res: express.Response,
  next: express.NextFunction
) => {
  const { email } = req.body;

  const user = await getUser({ filter: { email } });
  if (!user) return next(new ApiError("user not found", 404));

  if (!user.OTP) return next(new ApiError("OTP not found", 404));

  const otpData = user.OTP;

  // Check waiting time
  if (otpData.waitingTime && otpData.waitingTime.getTime() > Date.now()) {
    const remainingTime = Math.ceil(
      (otpData.waitingTime.getTime() - Date.now()) / 60000
    );
    return next(
      new ApiError("Please wait for " + remainingTime + " minutes", 409)
    );
  }

  // Apply rate limit
  const limit = otpRateLimits[otpData.countOfSentCode as number];
  if (limit) {
    otpData.waitingTime = new Date(Date.now() + limit.minutes * 60 * 1000);
    otpData.lastSentCount = limit.lastSentCount;
  }

  otpData.countOfSentCode++;
  user.OTP = otpData;
  await user.save();

  emailEmitter.emit("sendEmail", email, user.fullName, user.OTP.type);

  return res
    .status(200)
    .json({ success: true, message: "OTP sent successfully" });
};

export default resendOtp;
