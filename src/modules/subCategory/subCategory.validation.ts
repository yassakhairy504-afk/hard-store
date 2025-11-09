import joi from "joi";
import { generalFields } from "../../middlewares/validation.middleware.js";

export const createSubCategorySchema = {
  body: joi
    .object({
      name_en: generalFields.name.required(),
      name_ar: generalFields.name.required(),
      category: generalFields.name.required(),
    })
    .required(),
  file: generalFields.fileObject.required(),
};
export const updateSubCategorySchema = {
  params: joi.object({
    subCategoryId: generalFields.id.required(),
  }),
  body: joi.object({
    name_en: generalFields.name,
    name_ar: generalFields.name,
    category: generalFields.name,
  }),
  file: generalFields.fileObject,
};

export const getSubCategoryByIdSchema = {
  params: joi.object({
    subCategoryId: generalFields.id.required(),
  }),
};

export const getSubCategoriesSchema = {
  query: joi.object({
    name_en: generalFields.name,
    name_ar: generalFields.name,
    slug_en: generalFields.name,
    slug_ar: generalFields.name,
    category: generalFields.name,
    sort: generalFields.sort,
    createdAtFrom: generalFields.date,
    createdAtTo: generalFields.date,
    updatedAtFrom: generalFields.date,
    updatedAtTo: generalFields.date,
  }),
};
