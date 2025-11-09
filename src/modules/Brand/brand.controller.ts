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
import * as brandValidation from "./brand.validation.js";
import { asyncHandler } from "../../middlewares/error.handler.middleware.js";
import brandService from "./brand.service.js";
import discountRouter from "../Discount/discount.controller.js";

const brandRouter: Router = Router({ mergeParams: true });

brandRouter.use("/discount", discountRouter);

brandRouter.post(
  "/",
  auth(),
  onlySuperAdminAndAdmin(),
  upload.single("logo"),
  filesFilter(allowedfiles.image),
  validate(brandValidation.createBrandSchema),
  asyncHandler(brandService.createBrand)
);

brandRouter.patch(
  "/:brandId",
  auth(),
  onlySuperAdminAndAdmin(),
  upload.single("logo"),
  filesFilter(allowedfiles.image),
  validate(brandValidation.updateBrandSchema),
  asyncHandler(brandService.updateBrand)
);

brandRouter.delete(
  "/:brandId",
  auth(),
  onlySuperAdminAndAdmin(),
  validate(brandValidation.getBrandByIdSchema),
  asyncHandler(brandService.deleteBrand)
);

brandRouter.get(
  "/:brandId",
  auth(),
  validate(brandValidation.getBrandByIdSchema),
  asyncHandler(brandService.getBrandById)
);

brandRouter.get(
  "/",
  auth(),
  validate(brandValidation.getBrandsSchema),
  asyncHandler(brandService.getBrands)
);

export default brandRouter;
