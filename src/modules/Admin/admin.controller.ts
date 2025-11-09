import { Router } from "express";
import categoryRouter from "../Category/category.controller.js";
import subCategoryRouter from "../subCategory/subCategory.controller.js";
import brandRouter from "../Brand/brand.controller.js";
import productRouter from "../Product/product.controller.js";

const adminRouter: Router = Router();

adminRouter.use("/category", categoryRouter);
adminRouter.use("/subCategory", subCategoryRouter);
adminRouter.use("/brand", brandRouter);
adminRouter.use("/product", productRouter);

export default adminRouter;
