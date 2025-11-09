import { Types } from "mongoose";

export interface ICreateCategoryDTO {
  name_en: string;
  name_ar: string;
  logo: Express.Multer.File;
}
export interface IUpdateCategoryDTO {
  categoryId: string;
  name_en?: string;
  name_ar?: string;
  logo?: Express.Multer.File;
}

export interface IGetCategoryByIdDTO {
  categoryId: Types.ObjectId;
}

export interface getCategoriesDto {
  name_en?: string;
  name_ar?: string;
  slug_en?: string;
  slug_ar?: string;
  sort?: string;
  createdAtFrom?: Date;
  createdAtTo?: Date;
  updatedAtFrom?: Date;
  updatedAtTo?: Date;
}
