import { Types } from "mongoose";

export interface ICreateBrandDTO {
  name_en: string;
  name_ar: string;
  logo: Express.Multer.File;
}
export interface IUpdateBrandDTO {
  brandId: string;
  name_en?: string;
  name_ar?: string;
  logo?: Express.Multer.File;
}

export interface IGetCategoryByIdDTO {
  brandId: Types.ObjectId;
}

export interface getBrandsDto {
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
