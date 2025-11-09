import { Router } from "express";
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
import * as subCategoryvalidation from "./subCategory.validation.js";
import SubCategoryService from "./subCategory.service.js";
import { asyncHandler } from "../../middlewares/error.handler.middleware.js";
import discountRouter from "../Discount/discount.controller.js";

const subCategoryRouter: Router = Router({ mergeParams: true });

subCategoryRouter.use("/discount", discountRouter);

subCategoryRouter.post(
  "/",
  auth(),
  onlySuperAdminAndAdmin(),
  upload.single("logo"),
  filesFilter(allowedfiles.image),
  validate(subCategoryvalidation.createSubCategorySchema),
  asyncHandler(SubCategoryService.createSubCategory)
);
subCategoryRouter.patch(
  "/:subCategoryId",
  auth(),
  onlySuperAdminAndAdmin(),
  upload.single("logo"),
  filesFilter(allowedfiles.image),
  validate(subCategoryvalidation.updateSubCategorySchema),
  asyncHandler(SubCategoryService.updateSubCategory)
);

subCategoryRouter.delete(
  "/:subCategoryId",
  auth(),
  onlySuperAdminAndAdmin(),
  validate(subCategoryvalidation.getSubCategoryByIdSchema),
  asyncHandler(SubCategoryService.deleteSubCategory)
);

subCategoryRouter.get(
  "/:subCategoryId",
  auth(),
  validate(subCategoryvalidation.getSubCategoryByIdSchema),
  asyncHandler(SubCategoryService.getSubCategoryById)
);

subCategoryRouter.get(
  "/",
  auth(),
  validate(subCategoryvalidation.getSubCategoriesSchema),
  asyncHandler(SubCategoryService.getSubCategories)
);

export default subCategoryRouter;
