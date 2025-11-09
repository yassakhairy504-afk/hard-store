import type { Document, Types } from "mongoose";

export enum discountType {
  percentage = "percentage",
  fixed = "fixed",
}

export enum discountOn {
  product = "product",
  category = "category",
  subCategory = "subCategory",
  brand = "brand",
}

export type discount = {
  discountType: discountType;
  discountOn: discountOn;
  discount: Number;
  startDate: Date;
  endDate: Date;
};

export interface IProduct extends Document {
  _id: Types.ObjectId;
  name_en: string;
  name_ar: string;
  description_en: string;
  description_ar: string;
  slug_en: string;
  slug_ar: string;

  price: number;
  discount: discount | null;
  finalPrice?: number;

  stock: number;

  colors: string[];
  sizes: string[];

  thumbnail: {
    public_id: string;
    secure_url: string;
  };
  images: {
    public_id: string;
    secure_url: string;
  }[];
  category_en?: string;
  category_ar?: string;
  subCategory_en?: string;
  subCategory_ar?: string;
  brand_en?: string;
  brand_ar?: string;

  tags: string[];

  ratingCount: number;

  createdBy: Types.ObjectId;
  updatedBy: Types.ObjectId;

  createdAt: Date;
  updatedAt: Date;
}
