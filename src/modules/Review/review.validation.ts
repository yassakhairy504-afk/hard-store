import joi from "joi";
import { generalFields } from "../../middlewares/validation.middleware.js";

export const createReviewSchema = {
  body: joi
    .object({
      text: generalFields.text.required(),
      rating: generalFields.rating.required(),
      productId: generalFields.id.required(),
    })
    .required(),
};
export const updateReviewSchema = {
  params: joi.object({
    reviewId: generalFields.id.required(),
  }),
  body: joi
    .object({
      text: generalFields.text,
      rating: generalFields.rating,
    })
    .required(),
};

export const getReviewSchema = {
  params: joi.object({
    reviewId: generalFields.id.required(),
  }),
};
