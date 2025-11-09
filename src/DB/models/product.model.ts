import mongoose, { Schema } from "mongoose";
import {
  discountOn,
  discountType,
  type IProduct,
} from "../../modules/Product/types/product.type.js";

const productSchema = new Schema<IProduct>(
  {
    name_en: {
      type: String,
      required: true,
      unique: true,
      minLength: [2, "Name must be at least 2 characters long"],
      maxLength: [150, "Name must be at most 150 characters long"],
    },
    name_ar: {
      type: String,
      required: true,
      unique: true,
      minLength: [2, "Name must be at least 2 characters long"],
      maxLength: [150, "Name must be at most 150 characters long"],
    },
    slug_en: {
      type: String,
      required: true,
    },
    slug_ar: {
      type: String,
      required: true,
    },
    description_en: {
      type: String,
      required: true,
    },
    description_ar: {
      type: String,
      required: true,
    },
    price: {
      type: Number,
      required: true,
    },
    discount: {
      discountType: {
        type: String,
        enum: Object.values(discountType),
      },
      discountOn: {
        type: String,
        enum: Object.values(discountOn),
      },
      discount: Number,
      startDate: Date,
      endDate: Date,
    },
    finalPrice: Number,
    stock: {
      type: Number,
      required: true,
    },
    colors: [String],
    sizes: [String],
    thumbnail: {
      public_id: String,
      secure_url: String,
    },
    images: [
      {
        public_id: String,
        secure_url: String,
      },
    ],
    category_en: {
      type: String,
      ref: "Category",
    },
    subCategory_en: {
      type: String,
      ref: "SubCategory",
    },
    brand_en: {
      type: String,
      ref: "Brand",
    },
    category_ar: {
      type: String,
      ref: "Category",
    },
    subCategory_ar: {
      type: String,
      ref: "SubCategory",
    },
    brand_ar: {
      type: String,
      ref: "Brand",
    },
    tags: [String],
    ratingCount: {
      type: Number,
      default: 0,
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
  },
  {
    timestamps: true,
    virtuals: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

productSchema.virtual("reviews", {
  ref: "Review",
  foreignField: "productId",
  localField: "_id",
});

const productModel =
  mongoose.models.Product || mongoose.model<IProduct>("Product", productSchema);

export default productModel;
