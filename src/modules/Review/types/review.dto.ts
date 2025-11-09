import type { Types } from "mongoose";

export interface ICreateReview {
  text: string;
  rating: number;
  productId: Types.ObjectId;
}
export interface IupdateReview {
  text: string;
  rating: number;
  reviewId: Types.ObjectId;
}
