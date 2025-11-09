import { Router } from "express";
import {
  auth,
  onlySuperAdminAndAdmin,
} from "../../middlewares/auth.middleware.js";
import {
  allowedfiles,
  filesFilterForFields,
  upload,
} from "../../middlewares/filesUpload.middleware.js";
import * as productValidation from "./product.validation.js";
import { validate } from "../../middlewares/validation.middleware.js";
import { asyncHandler } from "../../middlewares/error.handler.middleware.js";
import productService from "./product.service.js";
import discountRouter from "../Discount/discount.controller.js";

const productRouter: Router = Router();

productRouter.use("/discount", discountRouter);

productRouter.post(
  "/",
  auth(),
  onlySuperAdminAndAdmin(),
  upload.fields([
    { name: "images", maxCount: 20 },
    { name: "thumbnail", maxCount: 1 },
  ]),
  filesFilterForFields(allowedfiles.image, true),
  validate(productValidation.createProductSchema),
  asyncHandler(productService.createProduct)
);

productRouter.patch(
  "/:productId",
  auth(),
  onlySuperAdminAndAdmin(),
  upload.fields([
    { name: "images", maxCount: 20 },
    { name: "thumbnail", maxCount: 1 },
  ]),
  filesFilterForFields(allowedfiles.image, false),
  validate(productValidation.updateProductSchema),
  asyncHandler(productService.updateProduct)
);

productRouter.delete(
  "/:productId",
  auth(),
  onlySuperAdminAndAdmin(),
  validate(productValidation.getProductSchema),
  asyncHandler(productService.deleteProduct)
);

productRouter.get(
  "/:productId",
  auth(),
  validate(productValidation.getProductSchema),
  asyncHandler(productService.getProduct)
);

productRouter.get(
  "/",
  auth(),
  validate(productValidation.getProductsSchema),
  asyncHandler(productService.getProducts)
);

export default productRouter;
