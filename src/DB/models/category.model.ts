import mongoose, { model, Schema, Types } from "mongoose";
import type { ICategory } from "../../modules/Category/types/category.type.js";

const categorySchema = new Schema<ICategory>(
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

const categoryModel =
  mongoose.models.Category || model<ICategory>("Category", categorySchema);
export default categoryModel;
