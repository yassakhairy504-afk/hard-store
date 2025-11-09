import DatabaseService from "../../DB/DBservices.js";
import productModel from "../../DB/models/product.model.js";
import { entity, type IAuthRequest } from "../../globalTypes/globalTypes.js";
import {
  discountOn,
  discountType,
  type IProduct,
} from "./types/product.type.js";
import type { NextFunction, Response } from "express";
import * as productDTO from "./types/product.dto.js";
import { fileUpload } from "../../helpers/fileUpload.js";
import { ApiError } from "../../middlewares/error.handler.middleware.js";
import categoryModel from "../../DB/models/category.model.js";
import type { ICategory } from "../Category/types/category.type.js";
import type { ISubCategory } from "../subCategory/types/subCategory.type.js";
import subCategoryModel from "../../DB/models/subCategory.model.js";
import brandModel from "../../DB/models/brand.model.js";
import type { IBrand } from "../Brand/types/brand.type.js";
import slugify from "slugify";
import { logAction } from "../../logs/logs.action.js";
import { fileDelete } from "../../helpers/fileDelete.js";
import { Types } from "mongoose";
import reviewModel from "../../DB/models/review.model.js";
import type { IReview } from "../Review/types/review.types.js";

class ProductService {
  private Product = new DatabaseService<IProduct>(productModel);
  private Category = new DatabaseService<ICategory>(categoryModel);
  private SubCategory = new DatabaseService<ISubCategory>(subCategoryModel);
  private Brand = new DatabaseService<IBrand>(brandModel);
  private Review = new DatabaseService<IReview>(reviewModel);

  createProduct = async (
    req: IAuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    let data = { ...req.body } as productDTO.ICreateProductDTO["data"];
    const files = { ...req.files } as productDTO.ICreateProductDTO["files"];

    if (
      (!files || Object.keys(files).length === 0) &&
      (!data || Object.keys(data).length === 0)
    )
      return next(new ApiError(req.i18n.t("general.nofilesOrData"), 400));

    let thereIsDiscount: {
      thereIs: boolean;
      discountOn: discountOn;
    } = { thereIs: false, discountOn: discountOn.product };

    if (data.category_en || data.category_ar) {
      const category = await this.Category.findOne({
        filter: {
          $or: [{ name_en: data.category_en }, { name_ar: data.category_ar }],
        },
      });
      if (!category)
        return next(new ApiError(req.i18n.t("category.notFound"), 404));

      if (category.thereIsDiscount) {
        thereIsDiscount = {
          thereIs: true,
          discountOn: discountOn.category,
        };
      }
    }
    if (data.subCategory_en || data.subCategory_ar) {
      const subCategory = await this.SubCategory.findOne({
        filter: {
          $or: [
            { name_en: data.subCategory_en },
            { name_ar: data.subCategory_ar },
          ],
        },
      });
      if (!subCategory)
        return next(new ApiError(req.i18n.t("subCategory.notFound"), 404));

      if (subCategory.thereIsDiscount) {
        thereIsDiscount = {
          thereIs: true,
          discountOn: discountOn.subCategory,
        };
      }
    }
    if (data.brand_en || data.brand_ar) {
      const brand = await this.Brand.findOne({
        filter: {
          $or: [{ name_en: data.brand_en }, { name_ar: data.brand_ar }],
        },
      });
      if (!brand) return next(new ApiError(req.i18n.t("brand.notFound"), 404));

      if (brand.thereIsDiscount) {
        thereIsDiscount = {
          thereIs: true,
          discountOn: discountOn.brand,
        };
      }
    }

    const slug_en = (slugify as any)(data.name_en, { lower: true });
    const slug_ar = (slugify as any)(data.name_ar, { lower: true });

    const product = await this.Product.findOne({
      filter: { $or: [{ slug_en }, { slug_ar }] },
    });

    if (product) {
      logAction(entity.Product, "Create Product Failed - Already Exists", {
        performedBy: req.user._id,
        details: `Attempted to create product with name_en: ${data.name_en} or name_ar: ${data.name_ar}, but it already exists.`,
        ip: req.ip,
        agent: req.headers["user-agent"],
      });
      return res
        .status(409)
        .json({ message: req.i18n.t("product.alreadyExists") });
    }

    const newProduct = await this.Product.create({
      ...data,
      slug_en,
      slug_ar,
      createdBy: req.user._id,
    });

    if (!newProduct)
      return next(new ApiError(req.i18n.t("product.failed"), 500));

    const thumbnail = await fileUpload(files.thumbnail[0], {
      folder: `HardStore/products/${newProduct._id}/thumbnail`,
    });

    const images = await Promise.all(
      files.images.map((file) =>
        fileUpload(file, {
          folder: `HardStore/products/${newProduct._id}/images`,
        })
      )
    );

    newProduct.thumbnail = thumbnail;
    newProduct.images = images;
    await newProduct.save();

    if (thereIsDiscount.thereIs) {
      return res.status(201).json({
        message: req.i18n.t("product.created"),
        status: req.i18n.t(
          "product.discount.productBelongsToSpecificGroupAndDiscount"
        ),
      });
    }

    return res
      .status(201)
      .json({ message: req.i18n.t("product.created"), newProduct });
  };
  updateProduct = async (
    req: IAuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    const data = {
      ...req.body,
      productId: req.params.productId,
    } as productDTO.IUpdateProductDTO["data"];

    const files = { ...req.files } as productDTO.IUpdateProductDTO["files"];

    if (
      (!files || Object.keys(files).length === 0) &&
      (!data || Object.keys(data).length === 0)
    )
      return next(new ApiError(req.i18n.t("general.nofilesOrData"), 400));

    const product = await this.Product.findById(data!.productId);
    if (!product) {
      logAction(entity.Product, "update (failed)", {
        performedBy: req.user._id,
        details: `Failed to update product with data: ${JSON.stringify(data)}`,
        ip: req.ip,
        agent: req.headers["user-agent"],
      });
      return next(new ApiError(req.i18n.t("product.notFound"), 404));
    }

    if (files) {
      if (files.thumbnail) {
        const image = await fileUpload(files.thumbnail[0], {
          folder: `HardStore/products/${product._id}/thumbnail`,
        });

        if (image) {
          await fileDelete(product.thumbnail.public_id);
          product.thumbnail = image;
        }
      }

      if (files.images) {
        const images = await Promise.all(
          files.images.map((file) =>
            fileUpload(file, {
              folder: `HardStore/products/${product._id}/images`,
            })
          )
        );

        product.images.push(...images);
      }

      if (data.oldImages && data.oldImages.length) {
        await Promise.all(data.oldImages.map((image) => fileDelete(image)));

        product.images = product.images.filter(
          (image) => !data.oldImages.includes(image.public_id)
        );
      }

      await product.save();
    }

    if (data) {
      if (data.category_en || data.category_ar) {
        const category = await this.Category.findOne({
          filter: {
            $or: [{ name_en: data.category_en }, { name_ar: data.category_ar }],
          },
        });
        if (!category)
          return next(new ApiError(req.i18n.t("category.notFound"), 404));

        if (data.category_en) product.category_en = data.category_en;
        if (data.category_ar) product.category_ar = data.category_ar;
      }
      if (data.subCategory_en || data.subCategory_ar) {
        const subCategory = await this.SubCategory.findOne({
          filter: {
            $or: [
              { name_en: data.subCategory_en },
              { name_ar: data.subCategory_ar },
            ],
          },
        });
        if (!subCategory)
          return next(new ApiError(req.i18n.t("subCategory.notFound"), 404));

        if (data.subCategory_en) product.subCategory_en = data.subCategory_en;
        if (data.subCategory_ar) product.subCategory_ar = data.subCategory_ar;
      }
      if (data.brand_en || data.brand_ar) {
        const brand = await this.Brand.findOne({
          filter: {
            $or: [{ name_en: data.brand_en }, { name_ar: data.brand_ar }],
          },
        });
        if (!brand)
          return next(new ApiError(req.i18n.t("brand.notFound"), 404));

        if (data.brand_en) product.brand_en = data.brand_en;
        if (data.brand_ar) product.brand_ar = data.brand_ar;
      }

      if (data.name_en) {
        const slug_en = (slugify as any)(data.name_en, { lower: true });
        product.slug_en = slug_en;
      }
      if (data.name_ar) {
        const slug_ar = (slugify as any)(data.name_ar, { lower: true });
        product.slug_ar = slug_ar;
      }

      if (data.description_ar) product.description_ar = data.description_ar;
      if (data.description_en) product.description_en = data.description_en;
      if (data.stock) product.stock = data.stock;
      if (data.tags) product.tags = data.tags;
      if (data.colors) product.colors = data.colors;
      if (data.sizes) product.sizes = data.sizes;
    }

    await product.save();

    return res
      .status(200)
      .json({ message: req.i18n.t("product.updated"), product });
  };
  deleteProduct = async (
    req: IAuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    const productId = new Types.ObjectId(req.params.productId);

    const product = await this.Product.findById(productId);
    if (!product) {
      logAction(entity.Product, "delete (failed)", {
        performedBy: req.user._id,
        details: `Failed to delete product with id: ${productId}`,
        ip: req.ip,
        agent: req.headers["user-agent"],
      });
      return next(new ApiError(req.i18n.t("product.notFound"), 404));
    }

    await fileDelete(product.thumbnail.public_id);
    await Promise.all(
      product.images.map((image) => fileDelete(image.public_id))
    );

    await this.Product.deleteOne({ _id: productId });

    return res.status(200).json({ message: req.i18n.t("product.deleted") });
  };
  getProduct = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const productId = new Types.ObjectId(req.params.productId);
    const lang = req.i18n.language;

    const pipeline = [
      { $match: { _id: productId } },
      {
        $project: {
          _id: 1,
          thumbnail: 1,
          images: 1,
          price: 1,
          discount: 1,
          finalPrice: 1,
          stock: 1,
          tags: 1,
          colors: 1,
          sizes: 1,
          createdAt: 1,
          updatedAt: 1,
          name: lang === "en" ? "$name_en" : "$name_ar",
          category: lang === "en" ? "$category_en" : "$category_ar",
          subCategory: lang === "en" ? "$subCategory_en" : "$subCategory_ar",
          brand: lang === "en" ? "$brand_en" : "$brand_ar",
          description: lang === "en" ? "$description_en" : "$description_ar",
          slug: lang === "en" ? "$slug_en" : "$slug_ar",
        },
      },
      {
        $lookup: {
          from: "Reviews",
          localField: "_id",
          foreignField: "productId",
          as: "reviews",
        },
      },
    ];

    const product = await this.Product.aggregate(pipeline);

    if (!product[0]) {
      logAction(entity.Product, "get (failed)", {
        performedBy: req.user._id,
        details: `Failed to get product with id: ${productId}`,
        ip: req.ip,
        agent: req.headers["user-agent"],
      });

      return next(new ApiError(req.i18n.t("product.notFound"), 404));
    }

    const reviews = await this.Review.find({ filter: { productId } });
    product[0].reviews = reviews;

    return res.status(200).json({ product: product[0] });
  };

  getProducts = async (
    req: IAuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    const lang = req.i18n.language;
    const data = { ...req.query } as productDTO.IGetProductsDTO;

    const pipeline: any[] = [];

    const filters: any[] = [];

    // search filters

    // filters by name
    if (data.name_en)
      filters.push({ name_en: { $regex: data.name_en, $options: "i" } });
    if (data.name_ar)
      filters.push({ name_ar: { $regex: data.name_ar, $options: "i" } });
    if (data.slug_en)
      filters.push({ slug_en: { $regex: data.slug_en, $options: "i" } });
    if (data.slug_ar)
      filters.push({ slug_ar: { $regex: data.slug_ar, $options: "i" } });

    // filters by other fields
    if (data.category_en)
      filters.push({
        category_en: { $regex: data.category_en, $options: "i" },
      });
    if (data.category_ar)
      filters.push({
        category_ar: { $regex: data.category_ar, $options: "i" },
      });
    if (data.subCategory_en)
      filters.push({
        subCategory_en: { $regex: data.subCategory_en, $options: "i" },
      });
    if (data.subCategory_ar)
      filters.push({
        subCategory_ar: { $regex: data.subCategory_ar, $options: "i" },
      });
    if (data.brand_en)
      filters.push({ brand_en: { $regex: data.brand_en, $options: "i" } });
    if (data.brand_ar)
      filters.push({ brand_ar: { $regex: data.brand_ar, $options: "i" } });
    if (data.tags) filters.push({ tags: { $in: data.tags } });
    if (data.colors) filters.push({ colors: { $in: data.colors } });
    if (data.sizes) filters.push({ sizes: { $in: data.sizes } });

    // price filters
    if (data.minPrice || data.maxPrice) {
      const priceRange: any = {};
      if (data.minPrice) priceRange.$gte = Number(data.minPrice);
      if (data.maxPrice) priceRange.$lte = Number(data.maxPrice);
      filters.push({ price: priceRange });
    } else if (data.price) {
      filters.push({ price: Number(data.price) });
    }

    // أكد عليهم بعد ما تخلص ال discount
    // discount filters
    if (data.minDiscount)
      filters.push({ discount: { $gte: data.minDiscount } });
    if (data.maxDiscount)
      filters.push({ discount: { $lte: data.maxDiscount } });
    if (data.minStock) filters.push({ stock: { $gte: data.minStock } });
    if (data.maxStock) filters.push({ stock: { $lte: data.maxStock } });
    if (data.minRating) filters.push({ ratingCount: { $gte: data.minRating } });
    if (data.maxRating) filters.push({ ratingCount: { $lte: data.maxRating } });

    // date filters
    if (data.createdAtFrom || data.createdAtTo) {
      const range: any = {};
      if (data.createdAtFrom) range.$gte = new Date(data.createdAtFrom);
      if (data.createdAtTo) range.$lte = new Date(data.createdAtTo);
      filters.push({ createdAt: range });
    }

    if (data.updatedAtFrom || data.updatedAtTo) {
      const range: any = {};
      if (data.updatedAtFrom) range.$gte = new Date(data.updatedAtFrom);
      if (data.updatedAtTo) range.$lte = new Date(data.updatedAtTo);
      filters.push({ updatedAt: range });
    }

    if (filters.length) {
      pipeline.push({ $match: { $and: filters } });
    }

    pipeline.push(
      {
        $project: {
          _id: 1,
          thumbnail: 1,
          images: 1,
          price: 1,
          discount: 1,
          discountType: 1,
          finalPrice: 1,
          stock: 1,
          tags: 1,
          colors: 1,
          sizes: 1,
          createdAt: 1,
          updatedAt: 1,
          name: lang === "en" ? "$name_en" : "$name_ar",
          category: lang === "en" ? "$category_en" : "$category_ar",
          subCategory: lang === "en" ? "$subCategory_en" : "$subCategory_ar",
          brand: lang === "en" ? "$brand_en" : "$brand_ar",
          description: lang === "en" ? "$description_en" : "$description_ar",
          slug: lang === "en" ? "$slug_en" : "$slug_ar",
        },
      },
      {
        $lookup: {
          from: "reviews",
          localField: "_id",
          foreignField: "productId",
          as: "reviews",
        },
      }
    );

    const products = await this.Product.aggregate(pipeline);

    return res.status(200).json({ products });
  };
}
export default new ProductService();
