import type { NextFunction, Request, Response } from "express";
import DatabaseService from "../../DB/DBservices.js";
import UserModel from "../../DB/models/user.model.js";
import {
  entity,
  OtpType,
  SuperAdmin,
  UserRoles,
  type IAuthRequest,
  type IUser,
} from "../../globalTypes/globalTypes.js";
import * as authDTO from "./DTO/auth.dto.js";
import getUser from "../../helpers/getUser.js";
import { emailEmitter } from "../../utils/email/emailEvent.js";
import { ApiError } from "../../middlewares/error.handler.middleware.js";
import checkOTPVerificationAndLog from "../../helpers/checkOTPVerificationAndLog.js";
import checkUserStatusAndLog from "../../helpers/checkUserStatusAndLog.js";
import { compare } from "../../utils/hashing/hash.js";
import {
  generateAccessToken,
  generateRefreshToken,
} from "../../helpers/createToken.js";
import { logAction } from "../../logs/logs.action.js";
import { verifyToken } from "../../utils/token/token.js";

class AuthService {
  private User = new DatabaseService<IUser>(UserModel);

  signUp = async (req: Request, res: Response, next: NextFunction) => {
    const userData: authDTO.ISignUp = req.body;

    const userExist = await getUser({ filter: { email: userData.email } });

    if (userExist) {
      logAction(entity.User, "user sign up (already exist)", {
        email: userData.email,
        ip: req.ip,
        agent: req.headers["user-agent"],
      });
      return next(new ApiError(req.i18n.t("auth.signup.alreadyExists"), 409));
    }

    const newUser = await this.User.create(userData);
    if (!newUser) {
      logAction(entity.User, "user sign up (failed)", {
        email: userData.email,
        ip: req.ip,
        agent: req.headers["user-agent"],
      });

      return next(new ApiError(req.i18n.t("auth.signup.failed"), 500));
    }

    emailEmitter.emit(
      "sendEmail",
      newUser.email,
      newUser.fullName,
      OtpType.register
    );

    logAction(entity.User, "user sign up (success)", {
      email: newUser.email,
      targetId: newUser._id,
      ip: req.ip,
      agent: req.headers["user-agent"],
    });

    const userResonse = {
      _id: newUser._id,
      fullName: newUser.fullName,
      email: newUser.email,
      profilePic: newUser.profilePic,
      role: newUser.role,
    };

    return res
      .status(201)
      .json({ message: req.i18n.t("auth.signup.success"), user: userResonse });
  };
  confirmEmail = async (req: Request, res: Response, next: NextFunction) => {
    const { email, otp }: authDTO.IConfirmEmail = req.body;

    const user = await getUser({ filter: { email } });

    if (!user) {
      logAction(entity.User, "email confirmation (user not found)", {
        email,
        ip: req.ip,
        agent: req.headers["user-agent"],
      });
      return next(new ApiError(req.i18n.t("user.notFound"), 404));
    }

    if (!checkOTPVerificationAndLog(user, req, next, otp)) return;

    user.OTP = null;
    user.isConfirmed = true;
    await user.save();

    logAction(entity.User, "email confirmation (success)", {
      email,
      ip: req.ip,
      agent: req.headers["user-agent"],
    });

    emailEmitter.emit("welcomeEmail", user.email, user.fullName, "welcome");

    return res.status(200).json({ message: req.i18n.t("user.confirmed") });
  };
  signIn = async (req: Request, res: Response, next: NextFunction) => {
    const { email, password }: authDTO.ISignIn = req.body;

    const user = await getUser({ filter: { email } });

    if (!user) {
      logAction(entity.User, "user sign in (not found)", {
        email: email,
        ip: req.ip,
        agent: req.headers["user-agent"],
      });

      return next(new ApiError(req.i18n.t("auth.signIn.wrongPassword"), 404));
    }

    if (!checkUserStatusAndLog(user, req, next)) return;

    const comparePassword = compare(password, user.password);

    if (!comparePassword) {
      logAction(entity.User, "user sign in (invalid password)", {
        email: email,
        ip: req.ip,
        agent: req.headers["user-agent"],
      });

      return next(new ApiError(req.i18n.t("auth.signIn.wrongPassword"), 400));
    }

    const accessToken = generateAccessToken(user, "1d");
    const refreshToken = generateRefreshToken(user);

    return res.status(200).json({
      message: "User logged in successfully",
      accessToken,
      refreshToken,
      role: user.role,
    });
  };
  forgotPassword = async (req: Request, res: Response, next: NextFunction) => {
    const { email }: authDTO.IForgotPassword = req.body;

    const user = await getUser({ filter: { email } });

    if (!user) {
      logAction(entity.User, "forget password (user not found)", {
        email,
        ip: req.ip,
        agent: req.headers["user-agent"],
      });

      return next(new ApiError(req.i18n.t("user.notFound"), 404));
    }

    if (!checkUserStatusAndLog(user, req, next)) return;

    if (user.OTP?.type === OtpType.forgotPassword) {
      logAction(entity.User, "forget password (already requested)", {
        email,
        ip: req.ip,
        agent: req.headers["user-agent"],
      });

      return next(
        new ApiError(req.i18n.t("auth.forgotPassword.alreadyRequest"), 400)
      );
    }

    emailEmitter.emit(
      "sendEmail",
      user.email,
      user.fullName,
      OtpType.forgotPassword
    );

    logAction(entity.User, "forgot password (email sent)", {
      email,
      ip: req.ip,
      agent: req.headers["user-agent"],
    });

    return res
      .status(200)
      .json({ message: req.i18n.t("auth.forgotPassword.success") });
  };

  resetPassword = async (req: Request, res: Response, next: NextFunction) => {
    const {
      email,
      otp,
      password,
      confirmPassword,
    }: authDTO.IConfirmForgotPassword = req.body;

    if (password !== confirmPassword)
      return next(new ApiError(req.i18n.t("auth.resetPassword.notMatch"), 400));

    const user = await getUser({ filter: { email } });

    if (!user) return next(new ApiError(req.i18n.t("user.notFound"), 404));

    if (!checkUserStatusAndLog(user, req, next)) return;
    if (!checkOTPVerificationAndLog(user, req, next, otp)) return;

    user.password = password;
    user.OTP = null;
    user.changeCredentialTime = new Date(Date.now());
    await user.save();

    logAction(entity.User, "reset password (success)", {
      email,
      ip: req.ip,
      agent: req.headers["user-agent"],
    });

    return res
      .status(200)
      .json({ message: req.i18n.t("auth.resetPassword.success") });
  };
  refreshToken = async (
    req: IAuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    const { authorization } = req.body;

    if (!authorization)
      return next(new ApiError(req.i18n.t("auth.token.notProvided"), 401));

    const [bearer, token] = authorization.split(" ");

    if (!token || !bearer)
      return next(new ApiError(req.i18n.t("auth.token.invalid"), 401));

    if (bearer !== process.env.BEARER_REFRESH_TOKEN_SECRET)
      return next(new ApiError(req.i18n.t("auth.token.notProvided"), 401));

    const signature = process.env.JWT_REFRESH_SECRET;

    const decoded = verifyToken(token, signature!);
    if (!decoded) {
      logAction(entity.User, "refresh token (Invalid authorization token)", {
        ip: req.ip,
        agent: req.headers["user-agent"],
      });
      return next(new ApiError(req.i18n.t("auth.token.invalid"), 401));
    }

    if (decoded.type !== "refresh") {
      logAction(entity.User, "refresh token (Invalid authorization token)", {
        ip: req.ip,
        agent: req.headers["user-agent"],
      });
      return next(new ApiError(req.i18n.t("auth.token.invalid"), 401));
    }

    if (decoded.role === UserRoles.ADMIN || decoded.role === SuperAdmin)
      return next(new ApiError(req.i18n.t("auth.token.invalid"), 401));

    if (!decoded.exp || Date.now() > decoded.exp * 1000) {
      logAction(entity.User, "refresh token (token expired)", {
        ip: req.ip,
        agent: req.headers["user-agent"],
      });
      return next(new ApiError(req.i18n.t("auth.token.expired"), 401));
    }
    const user = await this.User.findById(decoded.id);
    if (!user) return next(new ApiError(req.i18n.t("user.notFound"), 404));

    if (
      user.changeCredentialTime &&
      decoded.iat! * 1000 < user.changeCredentialTime.getTime()
    ) {
      return next(
        new ApiError(req.i18n.t("auth.token.changeCredentials"), 401)
      );
    }

    if (user.role !== decoded.role) {
      logAction(entity.User, "refresh token (invalid role)", {
        email: user.email,
        ip: req.ip,
        agent: req.headers["user-agent"],
      });

      return next(new ApiError(req.i18n.t("auth.token.invalid"), 401));
    }

    if (!checkUserStatusAndLog(user, req, next)) return;

    const newAccessToken = generateAccessToken(user, "1d");

    logAction(entity.User, "refresh token", {
      email: user.email,
      ip: req.ip,
      agent: req.headers["user-agent"],
    });

    return res.status(200).json({
      message: req.i18n.t("auth.token.tokenRefreshed"),
      accessToken: newAccessToken,
    });
  };
}

export default new AuthService();
