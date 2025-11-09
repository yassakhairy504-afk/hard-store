import type { NextFunction, Response } from "express";
import DatabaseService from "../../DB/DBservices.js";
import { entity, type IAuthRequest } from "../../globalTypes/globalTypes.js";
import * as brandDTO from "./types/brand.dto.js";
import slugify from "slugify";
import { fileUpload } from "../../helpers/fileUpload.js";
import { fileDelete } from "../../helpers/fileDelete.js";
import { logAction } from "../../logs/logs.action.js";
import { Types } from "mongoose";
import type { IBrand } from "./types/brand.type.js";
import brandModel from "../../DB/models/brand.model.js";
class BrandService {
  private Brand = new DatabaseService<IBrand>(brandModel);

  createBrand = async (
    req: IAuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    const { name_en, name_ar } = req.body as brandDTO.ICreateBrandDTO;
    const logo = req.file as brandDTO.ICreateBrandDTO["logo"];

    const brand = await this.Brand.findOne({
      filter: { $or: [{ name_en }, { name_ar }] },
    });

    if (brand) {
      logAction(entity.Category, "Create Brand Failed - Already Exists", {
        performedBy: req.user._id,
        details: `Attempted to create Brand with name_en: ${name_en} or name_ar: ${name_ar}, but it already exists.`,
        ip: req.ip,
        agent: req.headers["user-agent"],
      });

      return res
        .status(409)
        .json({ message: req.i18n.t("brand.alreadyExists") });
    }

    const name_en_slug = (slugify as any)(name_en, { lower: true });
    const name_ar_slug = (slugify as any)(name_ar, { lower: true });

    const newBrand = await this.Brand.create({
      name_en,
      name_ar,
      createdBy: req.user._id,
      slug_en: name_en_slug,
      slug_ar: name_ar_slug,
    });

    const image = await fileUpload(logo, {
      folder: `HardStore/Brands/${newBrand._id}`,
    });

    newBrand.logo = {
      public_id: image.public_id,
      secure_url: image.secure_url,
    };

    await newBrand.save();

    logAction(entity.Brand, "Brand Created", {
      performedBy: req.user._id,
      details: `Created Brand with ID: ${newBrand._id}, name_en: ${name_en}, name_ar: ${name_ar}.`,
      ip: req.ip,
      agent: req.headers["user-agent"],
    });

    return res.status(201).json({
      message: req.i18n.t("brand.created"),
      data: newBrand,
    });
  };
  updateBrand = async (
    req: IAuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    const data = {
      ...req.body,
      brandId: req.params.brandId,
      logo: req.file,
    } as brandDTO.IUpdateBrandDTO;

    const brand = await this.Brand.findOne({
      filter: { _id: data.brandId },
    });

    if (!brand) {
      logAction(entity.Brand, "Update brand Failed - Not Found", {
        performedBy: req.user._id,
        details: `Attempted to update brand with ID: ${data.brandId}, but it was not found.`,
        ip: req.ip,
        agent: req.headers["user-agent"],
      });
      return res.status(404).json({ message: req.i18n.t("brand.notFound") });
    }

    if (data.name_en) {
      const name_en_slug = (slugify as any)(data.name_en, { lower: true });

      brand.name_en = data.name_en;
      brand.slug_en = name_en_slug;
    }
    if (data.name_ar) {
      const name_ar_slug = (slugify as any)(data.name_ar, { lower: true });
      brand.name_ar = data.name_ar;
      brand.slug_ar = name_ar_slug;
    }

    if (data.logo) {
      const image = await fileUpload(data.logo, {
        folder: `HardStore/Brands/${brand._id}`,
      });

      await fileDelete(brand.logo.public_id);

      brand.logo = {
        public_id: image.public_id,
        secure_url: image.secure_url,
      };
    }

    brand.updatedBy = req.user._id;
    await brand.save();

    logAction(entity.Category, "Brand Updated", {
      performedBy: req.user._id,
      details: `Updated Brand with ID: ${brand._id}.`,
      ip: req.ip,
      agent: req.headers["user-agent"],
    });

    return res.status(200).json({
      message: req.i18n.t("brand.updated"),
      data: brand,
    });
  };
  deleteBrand = async (
    req: IAuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    const brand = await this.Brand.findOne({
      filter: { _id: req.params.brandId },
    });

    if (!brand) {
      logAction(entity.Brand, "Delete Brand Failed - Not Found", {
        performedBy: req.user._id,
        details: `Attempted to delete Brand with ID: ${req.params.brandId}, but it was not found.`,
        ip: req.ip,
        agent: req.headers["user-agent"],
      });
      return res.status(404).json({ message: req.i18n.t("brand.notFound") });
    }

    await fileDelete(brand.logo.public_id);

    await this.Brand.deleteOne({ _id: req.params.brandId });

    logAction(entity.Brand, "Brand Deleted", {
      performedBy: req.user._id,
      details: `Deleted Brand with ID: ${brand._id}.`,
      ip: req.ip,
      agent: req.headers["user-agent"],
    });

    return res.status(200).json({
      message: req.i18n.t("brand.deleted"),
    });
  };
  getBrandById = async (
    req: IAuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    const brandId = new Types.ObjectId(req.params.brandId);

    const lang = req.i18n.language;

    const pipeline = [
      { $match: { _id: brandId } },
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

    const brand = await this.Brand.aggregate(pipeline);

    if (!brand[0]) {
      logAction(entity.Brand, "Get Brand Failed - Not Found", {
        performedBy: req.user._id,
        details: `Attempted to get brand with ID: ${brandId}, but it was not found.`,
        ip: req.ip,
        agent: req.headers["user-agent"],
      });
      return res.status(404).json({ message: req.i18n.t("brand.notFound") });
    }

    return res.status(200).json({ brand: brand[0] });
  };
  getBrands = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const data = { ...req.query } as brandDTO.getBrandsDto;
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

    const brands = await this.Brand.aggregate(pipeline);
    return res.status(200).json({ data: brands });
  };
}

export default new BrandService();
