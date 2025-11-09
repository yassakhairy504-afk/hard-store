import { EventEmitter } from "events";
import sendEmail from "./sendEmail.js";
import DatabaseService from "../../DB/DBservices.js";
import userModel from "../../DB/models/user.model.js";
import { OtpType, type IUser } from "../../globalTypes/globalTypes.js";
import generateNumericId from "../../helpers/generateNumericId.js";
import { hash } from "../hashing/hash.js";
import { templateOTP } from "./templateOTP.js";
import { templateWelcome } from "./templetWelcome.js";

export const message = {
  register:
    "Thank you for registering with [ Hard Store ]. To complete your registration, please enter the code.",
  login: "To complete your login, please enter the code.",
  resetPassword: "To reset your password, please enter the code.",
  loginWithGoogle: "Thank you for using [Hard Store].",
};

export const emailEmitter = new EventEmitter();

emailEmitter.on("sendEmail", async (email, userName, subject) => {
  const User = new DatabaseService<IUser>(userModel);

  const user = await User.findOne({ filter: { email } });
  if (!user) throw new Error("invalid email");

  // generate otp
  const otp = generateNumericId(4);
  const hashOTP = hash({ plainText: otp });
  const expiresIn = new Date(Date.now() + 2 * 60 * 1000); // 2 minutes

  // update user OTP
  if (user.OTP && user.OTP.type === subject) {
    user.OTP = {
      ...user.OTP,
      code: hashOTP,
      expiresIn,
    };
  } else {
    user.OTP = {
      code: hashOTP,
      expiresIn,
      type: subject,
      countOfSentCode: 1,
    };
  }

  await user.save();

  let msg;
  switch (subject) {
    case OtpType.register:
      msg = message.register;
      break;
    case OtpType.login:
      msg = message.login;
      break;
    case OtpType.forgotPassword:
      msg = message.resetPassword;
      break;
    default:
      msg = "Here is your OTP code:";
  }

  const html = templateOTP(otp, userName, subject, msg);

  await sendEmail({
    to: email,
    subject: subject,
    html,
  });
});

emailEmitter.on("welcomeEmail", async (email, userName, lang = "en") => {
  const html = templateWelcome(userName, lang);

  await sendEmail({
    to: email,
    subject: "Welcome to Hard Store",
    html,
  });
});
