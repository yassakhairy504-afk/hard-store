import type { Document, Types } from "mongoose";

export enum ReviewRatingLabel {
  bad = "bad",
  average = "average",
  good = "good",
  veryGood = "veryGood",
  excellent = "excellent",
}

export interface IReview extends Document {
  _id: Types.ObjectId;
  createdBy: Types.ObjectId;
  productId: Types.ObjectId;
  text: string;
  rating: number;
  ratingLabel?: ReviewRatingLabel;
  createdAt: Date;
  updatedAt: Date;
}
