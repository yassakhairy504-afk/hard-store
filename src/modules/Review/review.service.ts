import DatabaseService from "../../DB/DBservices.js";
import reviewModel from "../../DB/models/review.model.js";
import { type IReview, ReviewRatingLabel } from "./types/review.types.js";
import { entity, type IAuthRequest } from "../../globalTypes/globalTypes.js";
import { logAction } from "../../logs/logs.action.js";
import * as reviewDTO from "./types/review.dto.js";
import type { NextFunction, Response } from "express";
import { ApiError } from "../../middlewares/error.handler.middleware.js";
import { Types } from "mongoose";
import productModel from "../../DB/models/product.model.js";
import type { IProduct } from "../Product/types/product.type.js";

class ReviewService {
  private Review = new DatabaseService<IReview>(reviewModel);
  private Product = new DatabaseService<IProduct>(productModel);

  createReview = async (
    req: IAuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    const data = { ...req.body } as reviewDTO.ICreateReview;

    const product = await this.Product.findById(data.productId);

    if (!product) {
      logAction(entity.Review, "Create Review Failed (Invalid Product)", {
        performedBy: req.user._id,
        details: `Attempted to create Review with data: ${data}, but it failed.`,
        ip: req.ip,
        agent: req.headers["user-agent"],
      });
      return next(new ApiError(req.i18n.t("review.create.failed"), 500));
    }

    const ratingLabelMap: Record<number, ReviewRatingLabel> = {
      1: ReviewRatingLabel.bad,
      2: ReviewRatingLabel.average,
      3: ReviewRatingLabel.good,
      4: ReviewRatingLabel.veryGood,
      5: ReviewRatingLabel.excellent,
    };
    const ratingLabel = ratingLabelMap[data.rating];

    if (!ratingLabel) {
      logAction(entity.Review, "Create Review Failed (Invalid Rating)", {
        performedBy: req.user._id,
        details: `Attempted to create Review with data: ${data}, but it failed.`,
        ip: req.ip,
        agent: req.headers["user-agent"],
      });
      return next(new ApiError(req.i18n.t("review.create.failed"), 500));
    }

    const review = await this.Review.create({
      createdBy: req.user._id,
      ...data,
      ratingLabel,
    });

    if (!review) {
      logAction(entity.Review, "Create Review Failed", {
        performedBy: req.user._id,
        details: `Attempted to create Review with data: ${data}, but it failed.`,
        ip: req.ip,
        agent: req.headers["user-agent"],
      });
      return next(new ApiError(req.i18n.t("review.create.failed"), 500));
    }

    product.ratingCount += 1;
    await product.save();

    logAction(entity.Review, "Create Review", {
      performedBy: req.user._id,
      details: `Created Review with id: ${review._id}`,
      ip: req.ip,
      agent: req.headers["user-agent"],
    });
    return res.status(201).json({ message: "Review Created", review });
  };
  updateReview = async (
    req: IAuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    const data = {
      ...req.body,
      reviewId: req.params.reviewId,
    } as reviewDTO.IupdateReview;

    const review = await this.Review.findOne({
      filter: { _id: data.reviewId, createdBy: req.user._id },
    });

    if (!review) {
      logAction(entity.Review, "Update Review Failed (Invalid Review)", {
        performedBy: req.user._id,
        details: `Attempted to update Review with data: ${data}, but it failed.`,
        ip: req.ip,
        agent: req.headers["user-agent"],
      });
      return next(new ApiError(req.i18n.t("review.notFound"), 500));
    }

    const product = await this.Product.findById(review.productId);

    if (!product) {
      logAction(entity.Review, "Update Review Failed (Invalid Product)", {
        performedBy: req.user._id,
        details: `Attempted to update Review with data: ${data}, but it failed.`,
        ip: req.ip,
        agent: req.headers["user-agent"],
      });
      return next(new ApiError(req.i18n.t("product.notFound"), 500));
    }

    if (data.text) review.text = data.text;

    if (data.rating) {
      review.rating = data.rating;
      const ratingLabelMap: Record<number, ReviewRatingLabel> = {
        1: ReviewRatingLabel.bad,
        2: ReviewRatingLabel.average,
        3: ReviewRatingLabel.good,
        4: ReviewRatingLabel.veryGood,
        5: ReviewRatingLabel.excellent,
      };
      const ratingLabel = ratingLabelMap[data.rating];

      if (!ratingLabel) {
        logAction(entity.Review, "Create Review Failed (Invalid Rating)", {
          performedBy: req.user._id,
          details: `Attempted to create Review with data: ${data}, but it failed.`,
          ip: req.ip,
          agent: req.headers["user-agent"],
        });
        return next(new ApiError(req.i18n.t("review.create.failed"), 500));
      }

      review.ratingLabel = ratingLabel;
    }

    await review.save();

    logAction(entity.Review, "Update Review", {
      performedBy: req.user._id,
      details: `Updated Review with id: ${review._id}`,
      ip: req.ip,
      agent: req.headers["user-agent"],
    });
    return res.status(200).json({ message: "Review Updated", review });
  };
  deleteReview = async (
    req: IAuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    const reviewId = new Types.ObjectId(req.params.reviewId);

    const review = await this.Review.findOne({
      filter: { _id: reviewId, createdBy: req.user._id },
    });

    if (!review) {
      logAction(entity.Review, "Delete Review Failed (Invalid Review)", {
        performedBy: req.user._id,
        details: `Attempted to delete Review with id: ${reviewId}, but it failed.`,
        ip: req.ip,
        agent: req.headers["user-agent"],
      });
      return next(new ApiError(req.i18n.t("review.notFound"), 500));
    }

    const product = await this.Product.findById(review.productId);

    if (!product) {
      logAction(entity.Review, "Delete Review Failed (Invalid Product)", {
        performedBy: req.user._id,
        details: `Attempted to delete Review with id: ${reviewId}, but it failed.`,
        ip: req.ip,
        agent: req.headers["user-agent"],
      });
      return next(new ApiError(req.i18n.t("product.notFound"), 500));
    }

    await this.Review.deleteOne({ _id: reviewId });

    product.ratingCount -= 1;
    await product.save();

    logAction(entity.Review, "Delete Review", {
      performedBy: req.user._id,
      details: `Deleted Review with id: ${reviewId}`,
      ip: req.ip,
      agent: req.headers["user-agent"],
    });
    return res.status(200).json({ message: req.i18n.t("review.deleted") });
  };
  getReview = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const reviewId = new Types.ObjectId(req.params.reviewId);

    const review = await this.Review.findOne({
      filter: { _id: reviewId, createdBy: req.user._id },
    });

    if (!review) {
      logAction(entity.Review, "Delete Review Failed (Invalid Review)", {
        performedBy: req.user._id,
        details: `Attempted to delete Review with id: ${reviewId}, but it failed.`,
        ip: req.ip,
        agent: req.headers["user-agent"],
      });
      return next(new ApiError(req.i18n.t("review.notFound"), 500));
    }

    const product = await this.Product.findById(review.productId);

    if (!product) {
      logAction(entity.Review, "Delete Review Failed (Invalid Product)", {
        performedBy: req.user._id,
        details: `Attempted to delete Review with id: ${reviewId}, but it failed.`,
        ip: req.ip,
        agent: req.headers["user-agent"],
      });
      return next(new ApiError(req.i18n.t("product.notFound"), 500));
    }

    return res.status(200).json({ review });
  };
}

export default new ReviewService();
