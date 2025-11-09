import type { NextFunction, Response } from "express";
import DatabaseService from "../../DB/DBservices.js";
import categoryModel from "../../DB/models/category.model.js";
import { entity, type IAuthRequest } from "../../globalTypes/globalTypes.js";
import type { ICategory } from "./types/category.type.js";
import * as categoryDTO from "./types/category.dto.js";
import slugify from "slugify";
import { fileUpload } from "../../helpers/fileUpload.js";
import { fileDelete } from "../../helpers/fileDelete.js";
import { logAction } from "../../logs/logs.action.js";
import { Types } from "mongoose";
class CategoryService {
  private Category = new DatabaseService<ICategory>(categoryModel);

  createCategory = async (
    req: IAuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    const { name_en, name_ar } = req.body as categoryDTO.ICreateCategoryDTO;
    const logo = req.file as categoryDTO.ICreateCategoryDTO["logo"];

    const category = await this.Category.findOne({
      filter: { $or: [{ name_en }, { name_ar }] },
    });

    if (category) {
      logAction(entity.Category, "Create Category Failed - Already Exists", {
        performedBy: req.user._id,
        details: `Attempted to create category with name_en: ${name_en} or name_ar: ${name_ar}, but it already exists.`,
        ip: req.ip,
        agent: req.headers["user-agent"],
      });

      return res
        .status(409)
        .json({ message: req.i18n.t("category.alreadyExists") });
    }

    const name_en_slug = (slugify as any)(name_en, { lower: true });
    const name_ar_slug = (slugify as any)(name_ar, { lower: true });

    const newCategory = await this.Category.create({
      name_en,
      name_ar,
      createdBy: req.user._id,
      slug_en: name_en_slug,
      slug_ar: name_ar_slug,
    });

    const image = await fileUpload(logo, {
      folder: `HardStore/categories/${newCategory._id}`,
    });

    newCategory.logo = {
      public_id: image.public_id,
      secure_url: image.secure_url,
    };

    await newCategory.save();

    logAction(entity.Category, "Category Created", {
      performedBy: req.user._id,
      details: `Created category with ID: ${newCategory._id}, name_en: ${name_en}, name_ar: ${name_ar}.`,
      ip: req.ip,
      agent: req.headers["user-agent"],
    });

    return res.status(201).json({
      message: req.i18n.t("category.created"),
      data: newCategory,
    });
  };
  updateCategory = async (
    req: IAuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    const data = {
      ...req.body,
      categoryId: req.params.categoryId,
      logo: req.file,
    } as categoryDTO.IUpdateCategoryDTO;

    const category = await this.Category.findOne({
      filter: { _id: req.params.categoryId },
    });

    if (!category) {
      logAction(entity.Category, "Update Category Failed - Not Found", {
        performedBy: req.user._id,
        details: `Attempted to update category with ID: ${req.params.categoryId}, but it was not found.`,
        ip: req.ip,
        agent: req.headers["user-agent"],
      });
      return res.status(404).json({ message: req.i18n.t("category.notFound") });
    }

    if (data.name_en) {
      const name_en_slug = (slugify as any)(data.name_en, { lower: true });

      category.name_en = data.name_en;
      category.slug_en = name_en_slug;
    }
    if (data.name_ar) {
      const name_ar_slug = (slugify as any)(data.name_ar, { lower: true });
      category.name_ar = data.name_ar;
      category.slug_ar = name_ar_slug;
    }

    if (data.logo) {
      const image = await fileUpload(data.logo, {
        folder: `HardStore/categories/${category._id}`,
      });

      await fileDelete(category.logo.public_id);

      category.logo = {
        public_id: image.public_id,
        secure_url: image.secure_url,
      };
    }

    category.updatedBy = req.user._id;
    await category.save();

    logAction(entity.Category, "Category Updated", {
      performedBy: req.user._id,
      details: `Updated category with ID: ${category._id}.`,
      ip: req.ip,
      agent: req.headers["user-agent"],
    });

    return res.status(200).json({
      message: req.i18n.t("category.updated"),
      data: category,
    });
  };
  deleteCategory = async (
    req: IAuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    const category = await this.Category.findOne({
      filter: { _id: req.params.categoryId },
    });

    if (!category) {
      logAction(entity.Category, "Delete Category Failed - Not Found", {
        performedBy: req.user._id,
        details: `Attempted to delete category with ID: ${req.params.categoryId}, but it was not found.`,
        ip: req.ip,
        agent: req.headers["user-agent"],
      });
      return res.status(404).json({ message: req.i18n.t("category.notFound") });
    }

    await fileDelete(category.logo.public_id);

    await this.Category.deleteOne({ _id: req.params.categoryId });

    logAction(entity.Category, "Category Deleted", {
      performedBy: req.user._id,
      details: `Deleted category with ID: ${category._id}.`,
      ip: req.ip,
      agent: req.headers["user-agent"],
    });

    return res.status(200).json({
      message: req.i18n.t("category.deleted"),
    });
  };
  getCategoryById = async (
    req: IAuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    const categoryId = new Types.ObjectId(req.params.categoryId);

    const lang = req.i18n.language;

    const pipeline = [
      { $match: { _id: categoryId } },
      {
        $project: {
          _id: 1,
          logo: 1,
          createdAt: 1,
          updatedAt: 1,
          name: lang === "en" ? "$name_en" : "$name_ar",
          slug: lang === "en" ? "$slug_en" : "$slug_ar",
        },
      },
    ];

    const category = await this.Category.aggregate(pipeline);

    if (!category[0]) {
      logAction(entity.Category, "Get Category Failed - Not Found", {
        performedBy: req.user._id,
        details: `Attempted to get category with ID: ${categoryId}, but it was not found.`,
        ip: req.ip,
        agent: req.headers["user-agent"],
      });
      return res.status(404).json({ message: req.i18n.t("category.notFound") });
    }

    return res.status(200).json({ category: category[0] });
  };
  getCategories = async (
    req: IAuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    const data = { ...req.query } as categoryDTO.getCategoriesDto;
    const lang = req.i18n.language;

    const pipeline: any[] = [];

    const filters: any[] = [];

    // search filters
    if (data.name_en)
      filters.push({ name_en: { $regex: data.name_en, $options: "i" } });
    if (data.name_ar)
      filters.push({ name_ar: { $regex: data.name_ar, $options: "i" } });
    if (data.slug_en)
      filters.push({ slug_en: { $regex: data.slug_en, $options: "i" } });
    if (data.slug_ar)
      filters.push({ slug_ar: { $regex: data.slug_ar, $options: "i" } });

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

    if (filters.length > 0) pipeline.push({ $match: { $and: filters } });

    pipeline.push({
      $project: {
        _id: 1,
        createdAt: 1,
        updatedAt: 1,
        logo: 1,
        slug: lang === "en" ? "$slug_en" : "$slug_ar",
        name: lang === "en" ? "$name_en" : "$name_ar",
      },
    });

    const categories = await this.Category.aggregate(pipeline);

    return res.status(200).json({ data: categories });
  };
}

export default new CategoryService();
