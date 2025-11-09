import { Router } from "express";
import { validate } from "../../middlewares/validation.middleware.js";
import * as authValidation from "./auth.validation.js";
import { asyncHandler } from "../../middlewares/error.handler.middleware.js";
import authService from "./auth.service.js";
import resendOtp from "../../utils/email/resendOtp.js";

const authRouter = Router();

authRouter.post(
  "/signup",
  validate(authValidation.signupSchema),
  asyncHandler(authService.signUp)
);

authRouter.post(
  "/resend-otp",
  validate(authValidation.resendOtpSchema),
  asyncHandler(resendOtp)
);

authRouter.post(
  "/confirm-email",
  validate(authValidation.confirmEmailSchema),
  asyncHandler(authService.confirmEmail)
);

authRouter.post(
  "/signin",
  validate(authValidation.signInSchema),
  asyncHandler(authService.signIn)
);

authRouter.post(
  "/forgot-password",
  validate(authValidation.forgotPasswordSchema),
  asyncHandler(authService.forgotPassword)
);

authRouter.post(
  "/reset-password",
  validate(authValidation.resetPasswordSchema),
  asyncHandler(authService.resetPassword)
);
authRouter.post(
  "/refresh-token",
  validate(authValidation.refreshTokenSchema),
  asyncHandler(authService.refreshToken)
);

export default authRouter;
