import joi from "joi";
import { generalFields } from "../../middlewares/validation.middleware.js";

export const createProductSchema = {
  body: joi
    .object({
      name_en: generalFields.name.required(),
      name_ar: generalFields.name.required(),
      description_en: generalFields.text.required(),
      description_ar: generalFields.text.required(),
      price: generalFields.price.required(),
      discount: generalFields.discount,
      discountType: generalFields.discountType,
      stock: generalFields.stock.required(),
      category_en: generalFields.name,
      subCategory_en: generalFields.name,
      brand_en: generalFields.name,
      category_ar: generalFields.name,
      subCategory_ar: generalFields.name,
      brand_ar: generalFields.name,
      tags: generalFields.tags,
      colors: generalFields.colors,
      sizes: generalFields.sizes,
    })
    .required(),
  files: joi
    .object({
      thumbnail: joi
        .array()
        .items(generalFields.fileObject)
        .min(1)
        .max(1)
        .required(),
      images: joi
        .array()
        .items(generalFields.fileObject)
        .min(1)
        .max(10)
        .required(),
    })
    .required(),
};
export const updateProductSchema = {
  params: joi.object({
    productId: generalFields.id.required(),
  }),
  body: joi.object({
    name_en: generalFields.name,
    name_ar: generalFields.name,
    description_en: generalFields.text,
    description_ar: generalFields.text,
    price: generalFields.price,
    discount: generalFields.discount,
    discountType: generalFields.discountType,
    stock: generalFields.stock,
    category_en: generalFields.name,
    subCategory_en: generalFields.name,
    brand_en: generalFields.name,
    category_ar: generalFields.name,
    subCategory_ar: generalFields.name,
    brand_ar: generalFields.name,
    tags: generalFields.tags,
    colors: generalFields.colors,
    sizes: generalFields.sizes,
    oldImages: joi.array().items(joi.string()),
  }),
  files: joi.object({
    thumbnail: joi.array().items(generalFields.fileObject).min(1).max(1),
    images: joi.array().items(generalFields.fileObject).min(1).max(10),
  }),
};

export const getProductSchema = {
  params: joi
    .object({
      productId: generalFields.id.required(),
    })
    .required(),
};

export const getProductsSchema = {
  query: joi.object({
    name_en: generalFields.name,
    name_ar: generalFields.name,
    slug_en: generalFields.slug,
    slug_ar: generalFields.slug,
    category_en: generalFields.name,
    subCategory_en: generalFields.name,
    brand_en: generalFields.name,
    category_ar: generalFields.name,
    subCategory_ar: generalFields.name,
    brand_ar: generalFields.name,
    tags: generalFields.tags,
    colors: generalFields.colors,
    sizes: generalFields.sizes,
    price: generalFields.price,
    minPrice: generalFields.price,
    maxPrice: generalFields.price,
    minDiscount: generalFields.discount,
    maxDiscount: generalFields.discount,
    minStock: generalFields.stock,
    maxStock: generalFields.stock,
    minRating: generalFields.rating,
    maxRating: generalFields.rating,
    sort: generalFields.sort,
    createdAtFrom: generalFields.date,
    createdAtTo: generalFields.date,
    updatedAtFrom: generalFields.date,
    updatedAtTo: generalFields.date,
  }),
};

export const createDiscountSchema = {
  body: joi.object({
    productId: generalFields.id.required(),
    discountType: generalFields.discountType.required(),
    discountOn: generalFields.discountOn.required(),
    discount: generalFields.discount.required(),
    startDate: generalFields.date.required(),
    endDate: generalFields.date.required(),
  }),
};
