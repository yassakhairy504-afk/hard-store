import joi from "joi";
import { generalFields } from "../../middlewares/validation.middleware.js";

export const signupSchema = {
  body: joi
    .object({
      fullName: generalFields.name.required(),
      email: generalFields.email.required(),
      password: generalFields.password.required(),
      confirmPassword: generalFields.confirmPassword.required(),
    })
    .required(),
};

export const resendOtpSchema = {
  body: joi
    .object({
      email: generalFields.email.required(),
    })
    .required(),
};

export const confirmEmailSchema = {
  body: joi
    .object({
      email: generalFields.email.required(),
      otp: generalFields.otp.required(),
    })
    .required(),
};

export const signInSchema = {
  body: joi
    .object({
      email: generalFields.email.required(),
      password: generalFields.password.required(),
    })
    .required(),
};

export const forgotPasswordSchema = {
  body: joi
    .object({
      email: generalFields.email.required(),
    })
    .required(),
};

export const resetPasswordSchema = {
  body: joi
    .object({
      email: generalFields.email.required(),
      otp: generalFields.otp.required(),
      password: generalFields.password.required(),
      confirmPassword: generalFields.password.required(),
    })
    .required(),
};

export const refreshTokenSchema = {
  body: joi
    .object({
      authorization: generalFields.token.required(),
    })
    .required(),
};
