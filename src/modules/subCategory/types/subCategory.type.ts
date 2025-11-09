import { Document, Types } from "mongoose";

export interface ISubCategory extends Document {
  _id: Types.ObjectId;
  name_en: string;
  name_ar: string;
  slug_en: string;
  slug_ar: string;
  category: string;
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
