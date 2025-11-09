import type { ObjectSchema } from "joi";
import joi from "joi";
import type { NextFunction, Request, Response } from "express";
import { Types } from "mongoose";
import { ApiError, asyncHandler } from "./error.handler.middleware.js";
import { addressTypes, UserRoles } from "../globalTypes/globalTypes.js";
import { ReviewRatingLabel } from "../modules/Review/types/review.types.js";
import {
  discountOn,
  discountType,
} from "../modules/Product/types/product.type.js";

export const validate = (schema: Record<string, ObjectSchema>) => {
  return asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const schemaKeys = Object.keys(schema);

      if (!schemaKeys.length) {
        return next(new ApiError("No validation schema provided", 400));
      }

      const validationErrors: { key: string; errors: string[] }[] = [];

      for (const key of schemaKeys) {
        const { error } = schema[key]!.validate(req[key as keyof Request], {
          abortEarly: false,
        });

        if (error) {
          validationErrors.push({
            key,
            errors: error.details.map((e) => e.message),
          });
        }
      }

      if (validationErrors.length) {
        return res
          .status(400)
          .json({ message: "Validation Error", validationErrors });
      }

      next();
    }
  );
};

export const generalFields = {
  name: joi.string().min(2).max(30),
  slug: joi.string().min(2).max(30),
  email: joi.string().email(),
  password: joi
    .string()
    .pattern(
      new RegExp(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!#%*?&])[A-Za-z\d@$!%*?&]{8,}$/
      )
    )
    .message(
      "Password must be at least 8 characters long and contain at least one uppercase letter, one lowercase letter, one number, and one special character."
    ),
  confirmPassword: joi.string().valid(joi.ref("password")).min(6),
  file: joi.object({
    secure_url: joi.string(),
    public_id: joi.string(),
  }),
  mobileNumber: joi.string(),
  // .pattern(new RegExp(/^(\+201|01|00201)[0-2,5]{1}[0-9]{8}/))
  // .message("in-valid mobile number"),
  userRoles: joi.string().custom((value, helper: any) => {
    return Object.values(UserRoles).includes(value)
      ? true
      : helper.message("in-valid role");
  }),
  id: joi.string().custom((value, helper: any) => {
    return Types.ObjectId.isValid(value)
      ? value
      : helper.message("in-valid id");
  }),
  fileObject: joi.object({
    fieldname: joi.string().required(),
    originalname: joi.string().required(),
    encoding: joi.string().required(),
    mimetype: joi.string().required(),
    buffer: joi.any().required(),
    size: joi.number().required(),
  }),
  date: joi.date(),
  otp: joi.string().pattern(/^[0-9]{4}$/),
  address: joi.string(),
  token: joi.string().pattern(/^(Refresh|Access|)\s[\w-]+\.[\w-]+\.[\w-]+$/),
  select: joi.string().min(1),
  sort: joi.string().min(1),
  populate: joi.array().items(joi.string()),
  seeMore: joi.boolean(),
  limit: joi.number().min(1),
  code: joi
    .string()
    .pattern(/^[A-Za-z0-9]{2,20}$/)
    .min(0)
    .max(20),
  expiresAt: joi
    .string()
    .pattern(/^(\d{4}-\d{2}-\d{2}T.*Z$)|^(\d{1,2}-\d{1,2}-\d{4})$/),
  text: joi.string().min(4).max(500),
  website: joi.string().uri({ scheme: ["https"] }), // allow only https URLs
  socialMediaLinks: joi.array().items(joi.string().uri({ scheme: ["https"] })),
  googleToken: joi.string().min(1).max(5000),
  lang: joi.string().valid("en", "ar"),
  lng: joi.string().valid("en", "ar"),
  addressTypes: joi.string().custom((value, helper: any) => {
    return Object.values(addressTypes).includes(value)
      ? true
      : helper.message("in-valid address type");
  }),
  price: joi.number().min(0),
  rating: joi.number().min(1).max(5),
  ratingLabel: joi.string().valid(...Object.values(ReviewRatingLabel)),
  discount: joi.number().min(0),
  discountType: joi.string().valid(...Object.values(discountType)),
  discountOn: joi.string().valid(...Object.values(discountOn)),
  stock: joi.number().min(0),
  quantity: joi.number().min(0),
  tags: joi.array().items(joi.string()),
  colors: joi.array().items(joi.string()),
  sizes: joi.array().items(joi.string()),
};
