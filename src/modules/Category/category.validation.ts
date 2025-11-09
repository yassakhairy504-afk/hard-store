import joi from "joi";
import { generalFields } from "../../middlewares/validation.middleware.js";

export const createCategorySchema = {
  body: joi
    .object({
      name_en: generalFields.name.required(),
      name_ar: generalFields.name.required(),
    })
    .required(),
  file: generalFields.fileObject.required(),
};

export const updateCategorySchema = {
  params: joi.object({
    categoryId: generalFields.id.required(),
  }),
  body: joi.object({
    name_en: generalFields.name,
    name_ar: generalFields.name,
  }),
  file: generalFields.fileObject,
};

export const getCategoryByIdSchema = {
  params: joi.object({
    categoryId: generalFields.id.required(),
  }),
};

export const getCategoriesSchema = {
  query: joi.object({
    name_en: generalFields.name,
    name_ar: generalFields.name,
    slug_en: generalFields.name,
    slug_ar: generalFields.name,
    sort: generalFields.sort,
    createdAtFrom: generalFields.date,
    createdAtTo: generalFields.date,
    updatedAtFrom: generalFields.date,
    updatedAtTo: generalFields.date,
  }),
};
