import type { Types } from "mongoose";
import { Document } from "mongoose";

export interface ICategory extends Document {
  _id: Types.ObjectId;
  name_en: string;
  name_ar: string;
  slug_en: string;
  slug_ar: string;
  logo: {
    public_id: string;
    secure_url: string;
  };
  thereIsDiscount: boolean;
  createdBy: Types.ObjectId;
  updatedBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}
