import express from "express";
import {
  globalErrorHandler,
  notFoundHanlder,
} from "./middlewares/error.handler.middleware.js";
import DBConnection from "./DB/DBconection.js";
import authRouter from "./modules/Auth/auth.controller.js";
import cors from "cors";
import { connectRedis } from "./config/redis.config.js";
import * as i18nextMiddleware from "i18next-http-middleware";
import i18next from "./config/i18next.config.js";
import userRouter from "./modules/User/user.controller.js";
import adminRouter from "./modules/Admin/admin.controller.js";
import categoryRouter from "./modules/Category/category.controller.js";
import subCategoryRouter from "./modules/subCategory/subCategory.controller.js";
import brandRouter from "./modules/Brand/brand.controller.js";
import reviewRouter from "./modules/Review/review.controller.js";
import productRouter from "./modules/Product/product.controller.js";

const appController = async (app: express.Application) => {
  app.use(cors());
  app.use(express.json());
  app.use("/uploads", express.static("uploads")); // file uploading

  await DBConnection(); // Initialize database connection
  await connectRedis(); // Initialize Redis connection

  app.use(i18nextMiddleware.handle(i18next));

  // Home route
  app.get("/", (req, res) => {
    res.send(req.i18n.t("welcome"));
  });

  // Routes
  app.use("/api/v1/auth", authRouter); // Auth routes
  app.use("/api/v1/user", userRouter); // User routes
  app.use("/api/v1/admin", adminRouter); // Admin routes
  app.use("/api/v1/category", categoryRouter); // Category routes
  app.use("/api/v1/subCategory", subCategoryRouter); // Subcategory routes
  app.use("/api/v1/brand", brandRouter); // Brand routes
  app.use("/api/v1/product", productRouter); // Product routes
  app.use("/api/v1/review", reviewRouter); // Review routes

  // Error handling

  app.all("/*dummy", notFoundHanlder); // Handle all unmatched routes
  app.use(globalErrorHandler); // Global error handler middleware
};

export default appController;
