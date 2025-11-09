import mongoose, { model, Schema, Types } from "mongoose";
import type { ISubCategory } from "../../modules/subCategory/types/subCategory.type.js";

const subCategorySchema = new Schema<ISubCategory>(
  {
    name_en: {
      type: String,
      required: true,
      unique: true,
      minLength: [2, "Name must be at least 2 characters long"],
      maxLength: [50, "Name must be at most 25 characters long"],
    },
    name_ar: {
      type: String,
      required: true,
      unique: true,
      minLength: [2, "Name must be at least 2 characters long"],
      maxLength: [50, "Name must be at most 25 characters long"],
    },
    slug_en: {
      type: String,
      required: true,
    },
    slug_ar: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      ref: "Category",
      required: true,
    },
    thereIsDiscount: {
      type: Boolean,
      default: false,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    updatedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
    logo: {
      secure_url: String,
      public_id: String,
    },
  },
  {
    timestamps: true,
    virtuals: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

const subCategoryModel =
  mongoose.models.SubCategory ||
  model<ISubCategory>("SubCategory", subCategorySchema);
export default subCategoryModel;
