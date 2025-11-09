import joi from "joi";
import { generalFields } from "../../middlewares/validation.middleware.js";

export const createDiscountForProductSchema = {
  params: joi
    .object({
      productId: generalFields.id.required(),
    })
    .required(),
  body: joi
    .object({
      discountType: generalFields.discountType.required(),
      discountOn: generalFields.discountOn.required(),
      discount: generalFields.discount.required(),
      startDate: generalFields.date.required(),
      endDate: generalFields.date.required(),
    })
    .required(),
};
export const updateDiscountForProductSchema = {
  params: joi
    .object({
      productId: generalFields.id.required(),
    })
    .required(),
  body: joi
    .object({
      discountType: generalFields.discountType,
      discount: generalFields.discount,
      startDate: generalFields.date,
      endDate: generalFields.date,
    })
    .required(),
};

export const deleteDiscountForProductSchema = {
  params: joi
    .object({
      productId: generalFields.id.required(),
    })
    .required(),
};

export const createDiscountForGroupSchema = {
  params: joi
    .object({
      groupId: generalFields.id.required(),
    })
    .required(),
  body: joi
    .object({
      discountType: generalFields.discountType.required(),
      discountOn: generalFields.discountOn.required(),
      discount: generalFields.discount.required(),
      startDate: generalFields.date.required(),
      endDate: generalFields.date.required(),
    })
    .required(),
};

export const updateDiscountForGroupSchema = {
  params: joi
    .object({
      groupId: generalFields.id.required(),
    })
    .required(),
  body: joi
    .object({
      discountType: generalFields.discountType,
      discountOn: generalFields.discountOn,
      discount: generalFields.discount,
      startDate: generalFields.date,
      endDate: generalFields.date,
    })
    .required(),
};

export const addProductToGroupSchema = {
  params: joi
    .object({
      groupId: generalFields.id.required(),
      productId: generalFields.id.required(),
    })
    .required(),
  body: joi
    .object({
      discountOn: generalFields.discountOn.required(),
    })
    .required(),
};

export const deleteDiscountForGroupSchema = {
  params: joi
    .object({
      groupId: generalFields.id.required(),
      discountOn: generalFields.discountOn.required(),
    })
    .required(),
};
