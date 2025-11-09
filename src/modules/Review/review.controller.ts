import { Router } from "express";
import reviewService from "./review.service.js";
import { asyncHandler } from "../../middlewares/error.handler.middleware.js";
import * as reviewValidation from "./review.validation.js";
import { validate } from "../../middlewares/validation.middleware.js";
import { auth } from "../../middlewares/auth.middleware.js";

const reviewRouter: Router = Router();

reviewRouter.post(
  "/",
  auth(),
  validate(reviewValidation.createReviewSchema),
  asyncHandler(reviewService.createReview)
);
reviewRouter.patch(
  "/:reviewId",
  auth(),
  validate(reviewValidation.updateReviewSchema),
  asyncHandler(reviewService.updateReview)
);

reviewRouter.delete(
  "/:reviewId",
  auth(),
  validate(reviewValidation.getReviewSchema),
  asyncHandler(reviewService.deleteReview)
);

reviewRouter.get(
  "/:reviewId",
  auth(),
  validate(reviewValidation.getReviewSchema),
  asyncHandler(reviewService.getReview)
);

export default reviewRouter;
