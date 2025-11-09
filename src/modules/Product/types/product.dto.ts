import type { Types } from "mongoose";
import type { discountOn, discountType } from "./product.type.js";

export interface ICreateProductDTO {
  data: {
    name_en: string;
    name_ar: string;
    description_en: string;
    description_ar: string;
    price: number;
    finalPrice?: number;
    stock: number;
    category_en?: string;
    subCategory_en?: string;
    brand_en?: string;
    category_ar?: string;
    subCategory_ar?: string;
    brand_ar?: string;
    tags: string[];
    colors: string[];
    sizes: string[];
  };
  files: {
    thumbnail: Express.Multer.File[];
    images: Express.Multer.File[];
  };
}

export interface IUpdateProductDTO {
  data: {
    productId: Types.ObjectId;
    name_en?: string;
    name_ar?: string;
    description_en?: string;
    description_ar?: string;
    price?: number;
    discount?: number;
    discountType?: discountType;
    finalPrice?: number;
    stock?: number;
    category_en?: string;
    subCategory_en?: string;
    brand_en?: string;
    category_ar?: string;
    subCategory_ar?: string;
    brand_ar?: string;
    tags?: string[];
    colors?: string[];
    sizes?: string[];
    oldImages: string[];
  };
  files?: {
    thumbnail?: Express.Multer.File[];
    images?: Express.Multer.File[];
  };
}

export interface IGetProductsDTO {
  name_en?: string;
  name_ar?: string;
  slug_en?: string;
  slug_ar?: string;
  category_en?: string;
  subCategory_en?: string;
  brand_en?: string;
  category_ar?: string;
  subCategory_ar?: string;
  brand_ar?: string;
  tags?: string[];
  colors?: string[];
  sizes?: string[];
  price?: number;
  minPrice?: number;
  maxPrice?: number;
  minDiscount?: number;
  maxDiscount?: number;
  minStock?: number;
  maxStock?: number;
  minRating?: number;
  maxRating?: number;
  sort?: string;
  createdAtFrom?: Date;
  createdAtTo?: Date;
  updatedAtFrom?: Date;
  updatedAtTo?: Date;
}
