import type { NextFunction, RequestHandler, Response } from "express";
import { ApiError, asyncHandler } from "./error.handler.middleware.js";
import {
  entity,
  UserRoles,
  type IAuthRequest,
  type IUser,
  SuperAdmin,
} from "../globalTypes/globalTypes.js";
import DatabaseService from "../DB/DBservices.js";
import UserModel from "../DB/models/user.model.js";
import { verifyToken } from "../utils/token/token.js";
import { logAction } from "../logs/logs.action.js";
import checkUserStatusAndLog from "../helpers/checkUserStatusAndLog.js";

export const auth = () => {
  return asyncHandler(
    async (req: IAuthRequest, res: Response, next: NextFunction) => {
      const User = new DatabaseService<IUser>(UserModel);

      const { authorization } = req.headers;
      if (!authorization)
        return next(new ApiError(req.i18n.t("auth.token.notProvided"), 401));

      const [bearer, token] = authorization.split(" ");

      if (
        !token ||
        !bearer ||
        bearer !== process.env.BEARER_ACCESS_TOKEN_SECRET
      )
        return next(new ApiError(req.i18n.t("auth.token.notProvided"), 401));

      const signature = process.env.JWT_ACCESS_SECRET;

      const decoded = verifyToken(token, signature!);
      if (!decoded) {
        logAction(entity.User, "access token (Invalid authorization token)", {
          ip: req.ip,
          agent: req.headers["user-agent"],
        });
        return next(new ApiError(req.i18n.t("auth.token.invalid"), 401));
      }

      if (decoded.type !== "access") {
        logAction(entity.User, "access token (Invalid authorization token)", {
          ip: req.ip,
          agent: req.headers["user-agent"],
        });
        return next(new ApiError(req.i18n.t("auth.token.invalid"), 401));
      }

      if (!decoded.exp || decoded.exp * 1000 < Date.now()) {
        logAction(entity.User, "access token (token expired)", {
          ip: req.ip,
          agent: req.headers["user-agent"],
        });
        return next(new ApiError(req.i18n.t("auth.token.expired"), 401));
      }

      const user = await User.findById(decoded.id);
      if (!user) return next(new ApiError(req.i18n.t("user.notFound"), 404));

      if (
        user.changeCredentialTime &&
        decoded.iat! * 1000 < user.changeCredentialTime.getTime()
      ) {
        return next(
          new ApiError(req.i18n.t("auth.token.changeCredentials"), 401)
        );
      }

      if (user.role != decoded.role) {
        logAction(entity.User, "access token (invalid role)", {
          email: user.email,
          ip: req.ip,
          agent: req.headers["user-agent"],
        });

        return next(new ApiError(req.i18n.t("user.unauthorized"), 401));
      }

      if (!checkUserStatusAndLog(user, req, next)) return;

      req.user = user;
      next();
    }
  );
};

export const onlySuperAdmin = (): RequestHandler => {
  return (req, res, next) => {
    const { user } = req as IAuthRequest;

    if (!user || user.role !== SuperAdmin) {
      return next(new ApiError("Forbidden", 403));
    }
    next();
  };
};
export const onlySuperAdminAndAdmin = (): RequestHandler => {
  return (req, res, next) => {
    const { user } = req as IAuthRequest;

    if (!user || (user.role !== SuperAdmin && user.role !== UserRoles.ADMIN)) {
      return next(new ApiError("Forbidden", 403));
    }
    next();
  };
};
