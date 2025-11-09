import DatabaseService from "../../DB/DBservices.js";
import subCategoryModel from "../../DB/models/subCategory.model.js";
import { entity, type IAuthRequest } from "../../globalTypes/globalTypes.js";
import * as subCategoryDTO from "./types/subCategory.dto.js";
import { logAction } from "../../logs/logs.action.js";
import { fileUpload } from "../../helpers/fileUpload.js";
import slugify from "slugify";
import { fileDelete } from "../../helpers/fileDelete.js";
import { Types } from "mongoose";
import type { ISubCategory } from "./types/subCategory.type.js";
import type { NextFunction, Response } from "express";

class SubCategoryService {
  private SubCategory = new DatabaseService<ISubCategory>(subCategoryModel);

  createSubCategory = async (
    req: IAuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    const data = {
      ...req.body,
      logo: req.file,
    } as subCategoryDTO.CreateSubCategoryDto;

    const subCategory = await this.SubCategory.findOne({
      filter: { $or: [{ name_en: data.name_en }, { name_ar: data.name_ar }] },
    });

    if (subCategory) {
      logAction(
        entity.SubCategory,
        "Create SubCategory Failed - Already Exists",
        {
          performedBy: req.user._id,
          details: `Attempted to create subCategory with name_en: ${data.name_en} or name_ar: ${data.name_ar}, but it already exists.`,
          ip: req.ip,
          agent: req.headers["user-agent"],
        }
      );
      return res
        .status(409)
        .json({ message: req.i18n.t("subCategory.alreadyExists") });
    }

    const name_en_slug = (slugify as any)(data.name_en, { lower: true });
    const name_ar_slug = (slugify as any)(data.name_ar, { lower: true });

    const newSubCategory = await this.SubCategory.create({
      name_ar: data.name_ar,
      name_en: data.name_en,
      slug_ar: name_ar_slug,
      slug_en: name_en_slug,
      category: data.category,
      createdBy: req.user._id,
    });

    const { public_id, secure_url } = await fileUpload(data.logo, {
      folder: `HardStore/sub-categories/${newSubCategory._id}`,
    });

    newSubCategory.logo = { public_id, secure_url };

    await newSubCategory.save();

    res.status(201).json({
      message: req.i18n.t("subCategory.created"),
      subCategory: newSubCategory,
    });
  };

  updateSubCategory = async (
    req: IAuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    const data = {
      ...req.body,
      subCategoryId: req.params.subCategoryId,
      logo: req.file,
    } as subCategoryDTO.updateSubCategoryDto;

    const subCategory = await this.SubCategory.findOne({
      filter: { _id: data.subCategoryId },
    });

    if (!subCategory) {
      logAction(entity.Category, "Update sub Category Failed - Not Found", {
        performedBy: req.user._id,
        details: `Attempted to update sub category with ID: ${data.subCategoryId}, but it was not found.`,
        ip: req.ip,
        agent: req.headers["user-agent"],
      });
      return res
        .status(404)
        .json({ message: req.i18n.t("subCategory.notFound") });
    }

    if (data.name_en) {
      const name_en_slug = (slugify as any)(data.name_en, { lower: true });

      subCategory.name_en = data.name_en;
      subCategory.slug_en = name_en_slug;
    }
    if (data.name_ar) {
      const name_ar_slug = (slugify as any)(data.name_ar, { lower: true });
      subCategory.name_ar = data.name_ar;
      subCategory.slug_ar = name_ar_slug;
    }

    if (data.logo) {
      const image = await fileUpload(data.logo, {
        folder: `HardStore/sub-categories/${subCategory._id}`,
      });

      await fileDelete(subCategory.logo.public_id);

      subCategory.logo = {
        public_id: image.public_id,
        secure_url: image.secure_url,
      };
    }

    subCategory.updatedBy = req.user._id;

    await subCategory.save();

    logAction(entity.SubCategory, "subCategory Updated", {
      performedBy: req.user._id,
      details: `Updated subCategory with ID: ${subCategory._id}.`,
      ip: req.ip,
      agent: req.headers["user-agent"],
    });

    return res.status(200).json({
      message: req.i18n.t("subCategory.updated"),
      data: subCategory,
    });
  };
  deleteSubCategory = async (
    req: IAuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    const subCategory = await this.SubCategory.findOne({
      filter: { _id: req.params.subCategoryId },
    });

    if (!subCategory) {
      logAction(entity.SubCategory, "Delete subCategory Failed - Not Found", {
        performedBy: req.user._id,
        details: `Attempted to delete category with ID: ${req.params.subCategoryId}, but it was not found.`,
        ip: req.ip,
        agent: req.headers["user-agent"],
      });
      return res
        .status(404)
        .json({ message: req.i18n.t("subCategory.notFound") });
    }

    await fileDelete(subCategory.logo.public_id);

    await this.SubCategory.deleteOne({ _id: subCategory._id });

    logAction(entity.Category, "subCategory Deleted", {
      performedBy: req.user._id,
      details: `Deleted category with ID: ${subCategory._id}.`,
      ip: req.ip,
      agent: req.headers["user-agent"],
    });

    return res.status(200).json({
      message: req.i18n.t("subCategory.deleted"),
    });
  };
  getSubCategoryById = async (
    req: IAuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    const subCategoryId = new Types.ObjectId(req.params.subCategoryId);

    const lang = req.i18n.language;

    const pipeline = [
      { $match: { _id: subCategoryId } },
      {
        $project: {
          _id: 1,
          logo: 1,
          category: 1,
          createdAt: 1,
          updatedAt: 1,
          name: lang === "en" ? "$name_en" : "$name_ar",
          slug: lang === "en" ? "$slug_en" : "$slug_ar",
        },
      },
    ];

    const subCategory = await this.SubCategory.aggregate(pipeline);

    if (!subCategory[0]) {
      logAction(entity.SubCategory, "Get subCategory Failed - Not Found", {
        performedBy: req.user._id,
        details: `Attempted to get sub category with ID: ${subCategoryId}, but it was not found.`,
        ip: req.ip,
        agent: req.headers["user-agent"],
      });

      return res
        .status(404)
        .json({ message: req.i18n.t("subCategory.notFound") });
    }

    return res.status(200).json({ subCategory: subCategory[0] });
  };
  getSubCategories = async (
    req: IAuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    const data = { ...req.query } as subCategoryDTO.getSubCategoriesDto;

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
        category: 1,
        createdAt: 1,
        updatedAt: 1,
        logo: 1,
        slug: lang === "en" ? "$slug_en" : "$slug_ar",
        name: lang === "en" ? "$name_en" : "$name_ar",
      },
    });

    const subCategories = await this.SubCategory.aggregate(pipeline);
    return res.status(200).json({ data: subCategories });
  };
}

export default new SubCategoryService();
