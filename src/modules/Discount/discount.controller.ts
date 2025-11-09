import { Router } from "express";
import discountService from "./discount.service.js";
import {
  auth,
  onlySuperAdminAndAdmin,
} from "../../middlewares/auth.middleware.js";
import { validate } from "../../middlewares/validation.middleware.js";
import * as discountValidation from "./discount.validation.js";
import { asyncHandler } from "../../middlewares/error.handler.middleware.js";

const discountRouter: Router = Router({ mergeParams: true });

discountRouter.post(
  "/:productId",
  auth(),
  onlySuperAdminAndAdmin(),
  validate(discountValidation.createDiscountForProductSchema),
  asyncHandler(discountService.createDiscountForProduct)
);
discountRouter.patch(
  "/:productId",
  auth(),
  onlySuperAdminAndAdmin(),
  validate(discountValidation.updateDiscountForProductSchema),
  asyncHandler(discountService.updateDiscountForProduct)
);

discountRouter.delete(
  "/:productId",
  auth(),
  onlySuperAdminAndAdmin(),
  validate(discountValidation.deleteDiscountForProductSchema),
  asyncHandler(discountService.deleteDiscountForProduct)
);

discountRouter.post(
  "/:groupId",
  auth(),
  onlySuperAdminAndAdmin(),
  validate(discountValidation.createDiscountForGroupSchema),
  asyncHandler(discountService.createDiscountForGroup)
);
discountRouter.patch(
  "/:groupId",
  auth(),
  onlySuperAdminAndAdmin(),
  validate(discountValidation.updateDiscountForGroupSchema),
  asyncHandler(discountService.updateDiscountForGroup)
);

discountRouter.patch(
  "/:groupId/:prodcutId",
  auth(),
  onlySuperAdminAndAdmin(),
  validate(discountValidation.addProductToGroupSchema),
  asyncHandler(discountService.addProductToGroup)
);

discountRouter.delete(
  "/:groupId",
  auth(),
  onlySuperAdminAndAdmin(),
  validate(discountValidation.deleteDiscountForGroupSchema),
  asyncHandler(discountService.deleteDiscountForGroup)
);

export default discountRouter;
