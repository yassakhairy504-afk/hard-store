import type { NextFunction, Response } from "express";
import { entity, type IAuthRequest } from "../../globalTypes/globalTypes.js";
import productModel from "../../DB/models/product.model.js";
import {
  discountOn,
  discountType,
  type IProduct,
} from "../Product/types/product.type.js";
import DatabaseService from "../../DB/DBservices.js";
import * as discountDTO from "./dto/discount.dto.js";
import { ApiError } from "../../middlewares/error.handler.middleware.js";
import { logAction } from "../../logs/logs.action.js";
import {
  checkApplyDiscountForProduct,
  checkDiscountExist,
} from "../../helpers/checkApplyDiscountForProduct.js";
import type { ICategory } from "../Category/types/category.type.js";
import categoryModel from "../../DB/models/category.model.js";
import type { ISubCategory } from "../subCategory/types/subCategory.type.js";
import subCategoryModel from "../../DB/models/subCategory.model.js";
import type { IBrand } from "../Brand/types/brand.type.js";
import brandModel from "../../DB/models/brand.model.js";
import type { Document } from "mongoose";

class DiscountService {
  private Product = new DatabaseService<IProduct>(productModel);
  private Category = new DatabaseService<ICategory>(categoryModel);
  private SubCategory = new DatabaseService<ISubCategory>(subCategoryModel);
  private Brand = new DatabaseService<IBrand>(brandModel);

  createDiscountForProduct = async (
    req: IAuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    const data = {
      ...req.body,
      productId: req.params.productId,
    } as discountDTO.ICreateDiscountForProduct;

    const product = await this.Product.findOne({
      filter: { _id: data.productId },
    });
    if (!product) {
      logAction(entity.Product, "Create Discount Failed (Invalid Product)", {
        performedBy: req.user._id,
        details: `Attempted to create Discount with data: ${data}, but it failed.`,
        ip: req.ip,
        agent: req.headers["user-agent"],
      });
      return next(new ApiError(req.i18n.t("product.notFound"), 404));
    }

    if (data.discountOn !== discountOn.product) {
      logAction(entity.Product, "Create Discount Failed (Invalid discountOn)", {
        performedBy: req.user._id,
        details: `Attempted to create Discount with data: ${data}, but it failed.`,
        ip: req.ip,
        agent: req.headers["user-agent"],
      });
      return next(
        new ApiError(req.i18n.t("product.discount.invalidDiscountOn"), 400)
      );
    }

    const discountExist = await checkDiscountExist(product, next, req, data);
    if (!discountExist) return false;

    const checkDiscount = await checkApplyDiscountForProduct(
      product,
      data.discount,
      data.discountType,
      data.startDate,
      data.endDate,
      next,
      req
    );

    if (!checkDiscount) return false;

    product.discount!.discount = data.discount;
    product.discount!.discountType = data.discountType;
    product.discount!.discountOn = data.discountOn;
    product.discount!.startDate = data.startDate;
    product.discount!.endDate = data.endDate;

    await product.save();

    logAction(entity.Product, "Discount Created Successfully", {
      performedBy: req.user._id,
      details: `Discount created for product with id: ${product._id} successfully.`,
      ip: req.ip,
      agent: req.headers["user-agent"],
    });

    return res
      .status(201)
      .json({ message: req.i18n.t("product.discount.created") });
  };

  updateDiscountForProduct = async (
    req: IAuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    const data = {
      ...req.body,
      productId: req.params.productId,
    } as discountDTO.IUpdateDiscountForProduct;

    const product = await this.Product.findOne({
      filter: { _id: data.productId },
    });
    if (!product) {
      logAction(entity.Product, "Create Discount Failed (Invalid Product)", {
        performedBy: req.user._id,
        details: `Attempted to create Discount with data: ${data}, but it failed.`,
        ip: req.ip,
        agent: req.headers["user-agent"],
      });
      return next(new ApiError(req.i18n.t("product.notFound"), 404));
    }

    if (product.discount!.discountOn !== discountOn.product) {
      logAction(entity.Product, "Create Discount Failed (Invalid discountOn)", {
        performedBy: req.user._id,
        details: `Attempted to create Discount with data: ${data}, but it failed.`,
        ip: req.ip,
        agent: req.headers["user-agent"],
      });
      return next(
        new ApiError(req.i18n.t("product.discount.invalidDiscountOn"), 400)
      );
    }

    const discountExist = await checkDiscountExist(product, next, req, data);
    if (!discountExist) return false;

    if (data.discount) {
      if (!data.discountType)
        return next(
          new ApiError(req.i18n.t("product.discount.discountTypeRequired"), 400)
        );

      const checkDiscount = await checkApplyDiscountForProduct(
        product,
        data.discount,
        data.discountType,
        data.startDate,
        data.endDate,
        next,
        req
      );

      if (!checkDiscount) return false;

      product.discount!.discountType = data.discountType;
      product.discount!.discount = data.discount;
    }
    if (data.startDate) product.discount!.startDate = data.startDate;
    if (data.endDate) product.discount!.endDate = data.endDate;

    await product.save();

    logAction(entity.Product, "Discount Updated Successfully", {
      performedBy: req.user._id,
      details: `Discount updated for product with id: ${product._id} successfully.`,
      ip: req.ip,
      agent: req.headers["user-agent"],
    });

    return res
      .status(200)
      .json({ message: req.i18n.t("product.discount.updated") });
  };

  deleteDiscountForProduct = async (
    req: IAuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    const productId = req.params.productId;

    const product = await this.Product.findOne({
      filter: { _id: productId },
    });
    if (!product) {
      logAction(entity.Product, "Delete Discount Failed (Invalid Product)", {
        performedBy: req.user._id,
        details: `Attempted to delete Discount for product with id: ${productId}, but it failed.`,
        ip: req.ip,
        agent: req.headers["user-agent"],
      });
      return next(new ApiError(req.i18n.t("product.notFound"), 404));
    }

    if (!product.discount) {
      logAction(entity.Product, "Delete Discount Failed (Discount not found)", {
        performedBy: req.user._id,
        details: `Attempted to delete Discount for product with id: ${productId}, but it failed.`,
        ip: req.ip,
        agent: req.headers["user-agent"],
      });
      return next(new ApiError(req.i18n.t("product.discount.notFound"), 404));
    }

    if (product.discount.discountOn !== discountOn.product) {
      logAction(entity.Product, "Delete Discount Failed (Invalid discountOn)", {
        performedBy: req.user._id,
        details: `Attempted to delete Discount for product with id: ${productId}, but it failed.`,
        ip: req.ip,
        agent: req.headers["user-agent"],
      });
      return next(
        new ApiError(req.i18n.t("product.discount.invalidDiscountOn"), 400)
      );
    }

    product.discount = null;
    await product.save();

    logAction(entity.Product, "Discount Deleted Successfully", {
      performedBy: req.user._id,
      details: `Discount deleted for product with id: ${product._id} successfully.`,
      ip: req.ip,
      agent: req.headers["user-agent"],
    });

    return res
      .status(200)
      .json({ message: req.i18n.t("product.discount.deleted") });
  };

  createDiscountForGroup = async (
    req: IAuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    const data = {
      ...req.body,
      groupId: req.params.groupId,
    } as discountDTO.IDiscountForGroup;

    if (data.discountOn === discountOn.product) {
      logAction(entity.Product, "Create Discount Failed (Invalid discountOn)", {
        performedBy: req.user._id,
        details: `Attempted to create Discount with data: ${data}, but it failed.`,
        ip: req.ip,
        agent: req.headers["user-agent"],
      });
      return next(
        new ApiError(req.i18n.t("product.discount.invalidDiscountOn"), 400)
      );
    }

    let group: ICategory | ISubCategory | IBrand | null = null;
    let products: IProduct[] = [];

    // check if group exists
    if (data.discountOn === discountOn.category)
      group = await this.Category.findById(data.groupId);

    if (data.discountOn === discountOn.subCategory)
      group = await this.SubCategory.findById(data.groupId);

    if (data.discountOn === discountOn.brand)
      group = await this.Brand.findById(data.groupId);

    if (!group) {
      logAction(entity.Product, "Create Discount Failed (Invalid Group)", {
        performedBy: req.user._id,
        details: `Attempted to create Discount with data: ${data}, but it failed.`,
        ip: req.ip,
        agent: req.headers["user-agent"],
      });
      return next(
        new ApiError(req.i18n.t("product.discount.notFoundGroup"), 404)
      );
    }

    // check discount exist
    if (group.thereIsDiscount) {
      logAction(
        entity.Product,
        "Create Discount Failed (Discount already exists)",
        {
          performedBy: req.user._id,
          details: `Attempted to create Discount with data: ${data}, but it failed.`,
          ip: req.ip,
          agent: req.headers["user-agent"],
        }
      );
      return next(
        new ApiError(req.i18n.t("product.discount.alreadyExists"), 400)
      );
    }

    // check products exist
    if (data.discountOn === discountOn.category)
      products = await this.Product.find({
        filter: { category: group._id },
      });

    if (data.discountOn === discountOn.subCategory)
      products = await this.Product.find({
        filter: { subCategory: group._id },
      });

    if (data.discountOn === discountOn.brand)
      products = await this.Product.find({
        filter: { brand: group._id },
      });

    if (!products.length) {
      logAction(entity.Product, "Create Discount Failed (Invalid Group)", {
        performedBy: req.user._id,
        details: `Attempted to create Discount with data: ${data}, but it failed.`,
        ip: req.ip,
        agent: req.headers["user-agent"],
      });
      return next(
        new ApiError(req.i18n.t("product.discount.notFountProducts"), 404)
      );
    }

    await Promise.all(
      products.map(async (product) => {
        const discountExist = await checkDiscountExist(
          product,
          next,
          req,
          data
        );
        if (!discountExist) return;

        const checkDiscount = await checkApplyDiscountForProduct(
          product,
          data.discount,
          data.discountType,
          data.startDate,
          data.endDate,
          next,
          req
        );
        if (!checkDiscount) return;

        product.discount = {
          discountType: data.discountType,
          discount: data.discount,
          discountOn: data.discountOn,
          startDate: data.startDate,
          endDate: data.endDate,
        };

        await product.save();
      })
    );

    group.thereIsDiscount = true;
    await group.save();

    logAction(entity.Product, "Discount Created Successfully", {
      performedBy: req.user._id,
      details: `Discount created for group with id: ${group._id} successfully.`,
      ip: req.ip,
      agent: req.headers["user-agent"],
    });

    return res
      .status(200)
      .json({ message: req.i18n.t("product.discount.created") });
  };

  updateDiscountForGroup = async (
    req: IAuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    const data = {
      ...req.body,
      groupId: req.params.groupId,
    } as discountDTO.IDiscountForGroup;

    if (data.discountOn === discountOn.product) {
      logAction(entity.Product, "Create Discount Failed (Invalid discountOn)", {
        performedBy: req.user._id,
        details: `Attempted to create Discount with data: ${data}, but it failed.`,
        ip: req.ip,
        agent: req.headers["user-agent"],
      });
      return next(
        new ApiError(req.i18n.t("product.discount.invalidDiscountOn"), 400)
      );
    }

    let group: ICategory | ISubCategory | IBrand | null = null;
    let products: IProduct[] = [];

    // check if group exists
    if (data.discountOn === discountOn.category)
      group = await this.Category.findById(data.groupId);

    if (data.discountOn === discountOn.subCategory)
      group = await this.SubCategory.findById(data.groupId);

    if (data.discountOn === discountOn.brand)
      group = await this.Brand.findById(data.groupId);

    if (!group) {
      logAction(entity.Product, "Create Discount Failed (Invalid Group)", {
        performedBy: req.user._id,
        details: `Attempted to create Discount with data: ${data}, but it failed.`,
        ip: req.ip,
        agent: req.headers["user-agent"],
      });
      return next(
        new ApiError(req.i18n.t("product.discount.notFoundGroup"), 404)
      );
    }

    // check discount exist
    if (!group.thereIsDiscount) {
      logAction(entity.Product, "Create Discount Failed (Invalid Group)", {
        performedBy: req.user._id,
        details: `Attempted to create Discount with data: ${data}, but it failed.`,
        ip: req.ip,
        agent: req.headers["user-agent"],
      });
      return next(
        new ApiError(req.i18n.t("product.discount.noDiscountForGroup"), 404)
      );
    }

    // check products exist
    if (data.discountOn === discountOn.category)
      products = await this.Product.find({
        filter: { category: group._id },
      });

    if (data.discountOn === discountOn.subCategory)
      products = await this.Product.find({
        filter: { subCategory: group._id },
      });

    if (data.discountOn === discountOn.brand)
      products = await this.Product.find({
        filter: { brand: group._id },
      });

    if (!products.length) {
      logAction(entity.Product, "Create Discount Failed (Invalid Group)", {
        performedBy: req.user._id,
        details: `Attempted to create Discount with data: ${data}, but it failed.`,
        ip: req.ip,
        agent: req.headers["user-agent"],
      });
      return next(
        new ApiError(req.i18n.t("product.discount.notFountProducts"), 404)
      );
    }

    // check discount exist

    if (!products[0]!.discount) {
      logAction(entity.Product, "update Discount Failed (Invalid Group)", {
        performedBy: req.user._id,
        details: `Attempted to update Discount with data: ${data}, but it failed.`,
        ip: req.ip,
        agent: req.headers["user-agent"],
      });
      return next(
        new ApiError(req.i18n.t("product.discount.noDiscountForGroup"), 404)
      );
    }

    if (products[0]!.discount.discountOn !== data.discountOn) {
      logAction(entity.Product, "update Discount Failed (Invalid Group)", {
        performedBy: req.user._id,
        details: `Attempted to update Discount with data: ${data}, but it failed.`,
        ip: req.ip,
        agent: req.headers["user-agent"],
      });
      return next(
        new ApiError(req.i18n.t("product.discount.invalidDiscountOn"), 404)
      );
    }

    await Promise.all(
      products.map(async (product) => {
        const discountExist = await checkDiscountExist(
          product,
          next,
          req,
          data
        );
        if (discountExist) return;

        const checkDiscount = await checkApplyDiscountForProduct(
          product,
          data.discount,
          data.discountType,
          data.startDate,
          data.endDate,
          next,
          req
        );
        if (!checkDiscount) return;

        product.discount = {
          discountType: data.discountType,
          discount: data.discount,
          discountOn: data.discountOn,
          startDate: data.startDate,
          endDate: data.endDate,
        };

        await product.save();
      })
    );

    group.thereIsDiscount = true;
    await group.save();

    logAction(entity.Product, "Discount update Successfully", {
      performedBy: req.user._id,
      details: `Discount updated for group with id: ${group._id} successfully.`,
      ip: req.ip,
      agent: req.headers["user-agent"],
    });

    return res
      .status(200)
      .json({ message: req.i18n.t("product.discount.updated") });
  };

  addProductToGroup = async (
    req: IAuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    const data = {
      ...req.body,
      groupId: req.params.groupId,
      productId: req.params.productId,
    };

    if (data.discountOn === discountOn.product) {
      return next(
        new ApiError(req.i18n.t("product.discount.invalidDiscountOn"), 404)
      );
    }

    let group: ICategory | ISubCategory | IBrand | null = null;
    let anotherProduct: IProduct | null = null;

    // check if group exists
    if (data.discountOn === discountOn.category)
      group = await this.Category.findById(data.groupId);

    if (data.discountOn === discountOn.subCategory)
      group = await this.SubCategory.findById(data.groupId);

    if (data.discountOn === discountOn.brand)
      group = await this.Brand.findById(data.groupId);

    if (!group) {
      logAction(entity.Product, "Create Discount Failed (Invalid Group)", {
        performedBy: req.user._id,
        details: `Attempted to create Discount with data: ${data}, but it failed.`,
        ip: req.ip,
        agent: req.headers["user-agent"],
      });
      return next(
        new ApiError(req.i18n.t("product.discount.notFoundGroup"), 404)
      );
    }

    // check discount exist
    if (!group.thereIsDiscount) {
      logAction(entity.Product, "Create Discount Failed (Invalid Group)", {
        performedBy: req.user._id,
        details: `Attempted to create Discount with data: ${data}, but it failed.`,
        ip: req.ip,
        agent: req.headers["user-agent"],
      });
      return next(
        new ApiError(req.i18n.t("product.discount.noDiscountForGroup"), 404)
      );
    }

    const product = await this.Product.findById(data.productId);

    if (!product) {
      logAction(entity.Product, "Create Discount Failed (Invalid Product)", {
        performedBy: req.user._id,
        details: `Attempted to create Discount with data: ${data}, but it failed.`,
        ip: req.ip,
        agent: req.headers["user-agent"],
      });
      return next(
        new ApiError(req.i18n.t("product.discount.notFoundProduct"), 404)
      );
    }

    if (product.discount) {
      logAction(
        entity.Product,
        "Create Discount Failed (Product Has Discount)",
        {
          performedBy: req.user._id,
          details: `Attempted to create Discount with data: ${data}, but it failed.`,
          ip: req.ip,
          agent: req.headers["user-agent"],
        }
      );
      return next(
        new ApiError(
          req.i18n.t("product.discount.alreadyExists", {
            discountOn: product.discount.discountOn,
          }),
          404
        )
      );
    }

    if (data.discountOn === discountOn.category) {
      anotherProduct = await this.Product.findOne({
        filter: {
          category: group._id,
          discount: {
            $exists: true,
          },
        },
      });
    } else if (data.discountOn === discountOn.subCategory) {
      anotherProduct = await this.Product.findOne({
        filter: {
          subCategory: group._id,
          discount: {
            $exists: true,
          },
        },
      });
    } else if (data.discountOn === discountOn.brand) {
      anotherProduct = await this.Product.findOne({
        filter: {
          brand: group._id,
          discount: {
            $exists: true,
          },
        },
      });
    }

    if (!anotherProduct) {
      return next(
        new ApiError(req.i18n.t("product.discount.noDiscountForGroup"), 404)
      );
    }

    product.discount = {
      discountType: anotherProduct.discount!.discountType,
      discountOn: anotherProduct.discount!.discountOn,
      discount: anotherProduct.discount!.discount,
      startDate: anotherProduct.discount!.startDate,
      endDate: anotherProduct.discount!.endDate,
    };
    if (anotherProduct?.discount?.discountType === discountType.percentage) {
      product.finalPrice =
        product.price -
        (product.price * Number(anotherProduct.discount!.discount)) / 100;
    } else if (anotherProduct?.discount?.discountType === discountType.fixed) {
      product.finalPrice =
        product.price - Number(anotherProduct.discount!.discount);
    }
  };

  deleteDiscountForGroup = async (
    req: IAuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    const data = {
      groupId: req.params.groupId,
      ...req.body,
    } as discountDTO.IDeleteDiscountForGroup;

    let group: ICategory | ISubCategory | IBrand | null = null;
    let products: IProduct[] = [];

    // check if group exists
    if (data.discountOn === discountOn.category)
      group = await this.Category.findById(data.groupId);

    if (data.discountOn === discountOn.subCategory)
      group = await this.SubCategory.findById(data.groupId);

    if (data.discountOn === discountOn.brand)
      group = await this.Brand.findById(data.groupId);

    if (!group) {
      logAction(entity.Product, "delete Discount Failed (Invalid Group)", {
        performedBy: req.user._id,
        details: `Attempted to delete Discount with data: ${data}, but it failed.`,
        ip: req.ip,
        agent: req.headers["user-agent"],
      });
      return next(
        new ApiError(req.i18n.t("product.discount.notFoundGroup"), 404)
      );
    }

    // check discount exist
    if (!group.thereIsDiscount) {
      logAction(entity.Product, "delete Discount Failed (Invalid Group)", {
        performedBy: req.user._id,
        details: `Attempted to delete Discount with data: ${data}, but it failed.`,
        ip: req.ip,
        agent: req.headers["user-agent"],
      });
      return next(
        new ApiError(req.i18n.t("product.discount.noDiscountForGroup"), 404)
      );
    }

    // check products exist
    if (data.discountOn === discountOn.category)
      products = await this.Product.find({
        filter: { category: group._id },
      });

    if (data.discountOn === discountOn.subCategory)
      products = await this.Product.find({
        filter: { subCategory: group._id },
      });

    if (data.discountOn === discountOn.brand)
      products = await this.Product.find({
        filter: { brand: group._id },
      });

    if (!products.length) {
      logAction(entity.Product, "delete Discount Failed (Invalid Group)", {
        performedBy: req.user._id,
        details: `Attempted to delete Discount with data: ${data}, but it failed.`,
        ip: req.ip,
        agent: req.headers["user-agent"],
      });
      return next(
        new ApiError(req.i18n.t("product.discount.noDiscountForGroup"), 404)
      );
    }

    await Promise.all(
      products.map(async (product) => {
        if (product.discount!.discountOn !== data.discountOn) {
          logAction(entity.Product, "delete Discount Failed (Invalid Group)", {
            performedBy: req.user._id,
            details: `Attempted to delete Discount with data: ${data}, but it failed.`,
            ip: req.ip,
            agent: req.headers["user-agent"],
          });
          return next(
            new ApiError(req.i18n.t("product.discount.invalidDiscountOn"), 404)
          );
        }

        product.discount = null;
        await product.save();
      })
    );

    group.thereIsDiscount = false;
    await group.save();

    logAction(entity.Product, "Discount delete Successfully", {
      performedBy: req.user._id,
      details: `Discount deleted for group with id: ${group._id} successfully.`,
      ip: req.ip,
      agent: req.headers["user-agent"],
    });

    return res
      .status(200)
      .json({ message: req.i18n.t("product.discount.deleted") });
  };
}

export default new DiscountService();
