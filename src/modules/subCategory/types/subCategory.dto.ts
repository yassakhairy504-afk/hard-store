import { Types } from "mongoose";

export interface CreateSubCategoryDto {
  name_en: string;
  name_ar: string;
  category: string;
  logo: Express.Multer.File;
}
export interface updateSubCategoryDto {
  subCategoryId: Types.ObjectId;
  name_en: string;
  name_ar: string;
  category: string;
  logo: Express.Multer.File;
}

export interface getSubCategoriesDto {
  name_en?: string;
  name_ar?: string;
  slug_en?: string;
  slug_ar?: string;
  category?: string;
  sort?: string;
  createdAtFrom?: Date;
  createdAtTo?: Date;
  updatedAtFrom?: Date;
  updatedAtTo?: Date;
}
