import { Router } from "express";
import categoryService from "./category.service.js";
import {
  auth,
  onlySuperAdminAndAdmin,
} from "../../middlewares/auth.middleware.js";
import {
  allowedfiles,
  filesFilter,
  upload,
} from "../../middlewares/filesUpload.middleware.js";
import { validate } from "../../middlewares/validation.middleware.js";
import * as categoryValidation from "./category.validation.js";
import { asyncHandler } from "../../middlewares/error.handler.middleware.js";
import discountRouter from "../Discount/discount.controller.js";

const categoryRouter: Router = Router({ mergeParams: true });

categoryRouter.use("/discount", discountRouter);

categoryRouter.post(
  "/",
  auth(),
  onlySuperAdminAndAdmin(),
  upload.single("logo"),
  filesFilter(allowedfiles.image),
  validate(categoryValidation.createCategorySchema),
  asyncHandler(categoryService.createCategory)
);

categoryRouter.patch(
  "/:categoryId",
  auth(),
  onlySuperAdminAndAdmin(),
  upload.single("logo"),
  filesFilter(allowedfiles.image),
  validate(categoryValidation.updateCategorySchema),
  asyncHandler(categoryService.updateCategory)
);

categoryRouter.delete(
  "/:categoryId",
  auth(),
  onlySuperAdminAndAdmin(),
  validate(categoryValidation.getCategoryByIdSchema),
  asyncHandler(categoryService.deleteCategory)
);

categoryRouter.get(
  "/:categoryId",
  auth(),
  validate(categoryValidation.getCategoryByIdSchema),
  asyncHandler(categoryService.getCategoryById)
);

categoryRouter.get(
  "/",
  auth(),
  validate(categoryValidation.getCategoriesSchema),
  asyncHandler(categoryService.getCategories)
);

export default categoryRouter;
