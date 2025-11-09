import type { NextFunction, Request } from "express";

import { ApiError } from "../middlewares/error.handler.middleware.js";
import type { IUser } from "../globalTypes/globalTypes.js";

const checkUserStatusAndLog = (
  user: IUser,
  req: Request,
  next: NextFunction
): boolean => {
  if (user.isConfirmed === false) {
    next(new ApiError("User not confirmed", 403));
    return false;
  }

  if (user.isDeleted) {
    next(new ApiError("User deleted", 403));
    return false;
  }

  if (user.isBlocked) {
    next(new ApiError("User blocked", 403));

    return false;
  }

  return true;
};

export default checkUserStatusAndLog;
