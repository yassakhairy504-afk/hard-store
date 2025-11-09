import {
  discountType,
  type IProduct,
} from "../modules/Product/types/product.type.js";
import { logAction } from "../logs/logs.action.js";
import { entity, type IAuthRequest } from "../globalTypes/globalTypes.js";
import type { NextFunction } from "express";
import { ApiError } from "../middlewares/error.handler.middleware.js";

export const checkApplyDiscountForProduct = async (
  product: IProduct,
  discount: number,
  dType: discountType,
  startDate: Date,
  endDate: Date,
  next: NextFunction,
  req: IAuthRequest
): Promise<boolean> => {
  // check discount >= price
  if (dType === "fixed" && discount >= product.price) {
    next(new ApiError(req.i18n.t("product.discount.discount>=price"), 400));

    await logAction(
      entity.Product,
      "Discount Creation Failed (Discount >= Price)",
      {
        performedBy: req.user._id,
        details: `Attempted to create Discount with data: ${discount}, but it failed.`,
        ip: req.ip,
        agent: req.headers["user-agent"],
      }
    );

    return false;
  }

  // check discount type
  if (dType === "percentage") {
    if (discount >= 100) {
      next(new ApiError(req.i18n.t("product.discount.discount>=100"), 400));

      await logAction(
        entity.Product,
        "Discount Creation Failed (Discount percentage >= 100)",
        {
          performedBy: req.user._id,
          details: `Attempted to create Discount with data: ${discount}, but it failed.`,
          ip: req.ip,
          agent: req.headers["user-agent"],
        }
      );

      return false;
    }

    product.finalPrice = product.price - (product.price * discount) / 100;
  } else product.finalPrice = product.price - discount;

  // check final price

  if (product.finalPrice <= 0) {
    await logAction(
      entity.Product,
      "Discount Creation Failed (Final price <= 0)",
      {
        performedBy: req.user._id,
        details: `Attempted to create Discount with data: ${discount}, but it failed.`,
        ip: req.ip,
        agent: req.headers["user-agent"],
      }
    );

    next(new ApiError(req.i18n.t("product.discount.cant<=0"), 400));

    return false;
  }

  // check date
  if (startDate >= endDate) {
    await logAction(
      entity.Product,
      "Discount Creation Failed (Invalid Date Range)",
      {
        performedBy: req.user._id,
        details: `Attempted to create Discount with data: ${discount}, but it failed.`,
        ip: req.ip,
        agent: req.headers["user-agent"],
      }
    );

    next(new ApiError(req.i18n.t("product.discount.invalidDateRange"), 400));

    return false;
  }

  return true;
};

export const checkDiscountExist = async (
  product: IProduct,
  next: NextFunction,
  req: IAuthRequest,
  data: any
): Promise<boolean> => {
  if (product.discount!.discountOn === data.discountOn) {
    await logAction(
      entity.Product,
      `Create Discount Failed (Discount already exists for ${product.discount!.discountOn})`,
      {
        performedBy: req.user._id,
        details: `Attempted to create Discount with data: ${data}, but it failed.`,
        ip: req.ip,
        agent: req.headers["user-agent"],
      }
    );
    next(
      new ApiError(
        req.i18n.t("product.discount.alreadyExists", {
          discountOn: product.discount!.discountOn,
        }),
        400
      )
    );

    return false;
  }
  return true;
};
