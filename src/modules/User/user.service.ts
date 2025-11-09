import type { NextFunction, Response } from "express";
import DatabaseService from "../../DB/DBservices.js";
import UserModel, {
  public_idForProfilePic,
  secure_urlForProfilePic,
} from "../../DB/models/user.model.js";
import {
  entity,
  type IAuthRequest,
  type IUser,
} from "../../globalTypes/globalTypes.js";
import { cacheHandler } from "../../utils/cashing/cacheHandler.js";
import { ApiError } from "../../middlewares/error.handler.middleware.js";
import * as userDTO from "./types/user.dto.js";
import { logAction } from "../../logs/logs.action.js";
import { compare } from "../../utils/hashing/hash.js";
import { fileUpload } from "../../helpers/fileUpload.js";
import { fileDelete } from "../../helpers/fileDelete.js";
class UserService {
  private User = new DatabaseService<IUser>(UserModel);

  getProfile = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const cahshUser = await cacheHandler.get(`user ${req.user._id}`);
    if (cahshUser) {
      return res
        .status(200)
        .json({ message: req.i18n.t("general.success"), user: cahshUser });
    }

    const user = await this.User.findOne({
      filter: { _id: req.user._id },
      select: "fullName email profilePic",
    });

    await cacheHandler.set(`user ${req.user._id}`, user);

    if (!user) return next(new ApiError(req.i18n.t("user.notFound"), 404));

    res.status(200).json({ user });
  };

  changeName = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const { fullName } = req.body as userDTO.IUpdateName;

    const user = await this.User.findOneAndUpdate({
      filter: { _id: req.user._id },
      update: { fullName },
    });

    if (!user) return next(new ApiError(req.i18n.t("user.notFound"), 404));

    logAction(entity.User, "update name successful", {
      targetId: user._id,
      doneBy: req.user._id,
      ip: req.ip,
      agent: req.headers["user-agent"],
    });

    await cacheHandler.del(`user ${req.user._id}`);

    res.status(200).json({ message: req.i18n.t("user.updated") });
  };

  changePassword = async (
    req: IAuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    const data = req.body as userDTO.IChangePassword;

    if (data.password !== data.confirmPassword)
      return next(new ApiError(req.i18n.t("auth.resetPassword.notMatch"), 400));

    const oldPasswordIsMatch = compare(data.currentPassword, req.user.password);
    if (!oldPasswordIsMatch) {
      logAction(entity.User, "Current password is incorrect", {
        targetId: req.user._id,
        doneBy: req.user._id,
        ip: req.ip,
        agent: req.headers["user-agent"],
      });

      return next(
        new ApiError(
          req.i18n.t("auth.resetPassword.currentPasswordIncorrect"),
          400
        )
      );
    }

    req.user.password = data.password;
    req.user.changeCredentialTime = new Date(Date.now());

    await req.user.save();

    logAction(entity.User, "update password successful", {
      targetId: req.user._id,
      doneBy: req.user._id,
      ip: req.ip,
      agent: req.headers["user-agent"],
    });

    await cacheHandler.del(`user ${req.user._id}`);

    res.status(200).json({ message: req.i18n.t("user.updated") });
  };
  changeProfilePic = async (
    req: IAuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    if (!req.file)
      return next(new ApiError(req.i18n.t("user.profilePic.notFound"), 404));

    const { secure_url, public_id } = await fileUpload(req.file, {
      folder: `HardStore/User/${req.user._id}/ProfilePic`,
    });

    console.log(req.user.profilePic);

    const profilePublic_id = req.user.profilePic.public_id;

    req.user.profilePic = { public_id, secure_url };

    await req.user.save();

    console.log(req.user.profilePic);

    logAction(entity.User, "update profile pic successful", {
      targetId: req.user._id,
      doneBy: req.user._id,
      ip: req.ip,
      agent: req.headers["user-agent"],
    });

    await fileDelete(profilePublic_id);

    await cacheHandler.del(`user ${req.user._id}`);

    res.status(200).json({ message: req.i18n.t("user.profilePic.updated") });
  };
  deleteProfilePic = async (
    req: IAuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    if (req.user.profilePic.public_id === public_idForProfilePic)
      return next(new ApiError(req.i18n.t("user.profilePic.notFound"), 404));

    const profilePublic_id = req.user.profilePic.public_id;

    await fileDelete(profilePublic_id);

    await this.User.findOneAndUpdate({
      filter: { _id: req.user._id },
      update: {
        profilePic: {
          public_id: public_idForProfilePic,
          secure_url: secure_urlForProfilePic,
        },
      },
    });

    logAction(entity.User, "delete profile pic successful", {
      targetId: req.user._id,
      doneBy: req.user._id,
      ip: req.ip,
      agent: req.headers["user-agent"],
    });

    await cacheHandler.del(`user ${req.user._id}`);

    res.status(200).json({ message: req.i18n.t("user.profilePic.deleted") });
  };

  addAddress = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const address = req.body as userDTO.IAddAddress;

    address.id = req.user.addresses.length + 1;
    const user = await this.User.findOneAndUpdate({
      filter: { _id: req.user._id },
      update: { $push: { addresses: address } },
    });

    if (!user) return next(new ApiError(req.i18n.t("user.notFound"), 404));

    logAction(entity.User, "add address successful", {
      targetId: user._id,
      doneBy: req.user._id,
      ip: req.ip,
      agent: req.headers["user-agent"],
    });

    await cacheHandler.del(`user ${user._id}`);

    res.status(200).json({ message: req.i18n.t("user.address.added") });
  };
  updateAddress = async (
    req: IAuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    const address = req.body as userDTO.IUpdateAddress;
    const addressId = Number(req.params.id);

    const user = await this.User.findOne({ filter: { _id: req.user._id } });

    if (!user) return next(new ApiError(req.i18n.t("user.notFound"), 404));

    const addressIndex = user.addresses.findIndex(
      (addr) => addr.id === addressId
    );
    if (addressIndex === -1)
      return next(new ApiError(req.i18n.t("user.address.notFound"), 404));

    const addr = user.addresses[addressIndex];
    if (!addr)
      return next(new ApiError(req.i18n.t("user.address.notFound"), 404));

    Object.assign(addr, address);

    await user.save();
    logAction(entity.User, "update address successful", {
      targetId: user._id,
      doneBy: req.user._id,
      ip: req.ip,
      agent: req.headers["user-agent"],
    });

    await cacheHandler.del(`user ${user._id}`);

    res.status(200).json({ message: req.i18n.t("user.address.updated") });
  };
  deleteAddress = async (
    req: IAuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    const addressId = Number(req.params.id);

    const user = await this.User.findOne({ filter: { _id: req.user._id } });

    if (!user) return next(new ApiError(req.i18n.t("user.notFound"), 404));

    const addressIndex = user.addresses.findIndex(
      (addr) => addr.id === addressId
    );
    if (addressIndex === -1)
      return next(new ApiError(req.i18n.t("user.address.notFound"), 404));

    const addr = user.addresses[addressIndex];
    if (!addr)
      return next(new ApiError(req.i18n.t("user.address.notFound"), 404));

    user.addresses.splice(addressIndex, 1);
    await user.save();

    logAction(entity.User, "delete address successful", {
      targetId: user._id,
      doneBy: req.user._id,
      ip: req.ip,
      agent: req.headers["user-agent"],
    });

    await cacheHandler.del(`user ${user._id}`);

    res.status(200).json({ message: req.i18n.t("user.address.deleted") });
  };
  getAddresses = async (
    req: IAuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    const user = await this.User.findOne({ filter: { _id: req.user._id } });

    if (!user) return next(new ApiError(req.i18n.t("user.notFound"), 404));

    if (!user.addresses)
      return next(new ApiError(req.i18n.t("user.address.notFoundAll"), 404));

    res.status(200).json({ addresses: user.addresses });
  };
  getAddress = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const addressId = Number(req.params.addressId);

    const user = await this.User.findOne({ filter: { _id: req.user._id } });

    if (!user) return next(new ApiError(req.i18n.t("user.notFound"), 404));

    const address = user.addresses.find(
      (addr) => addr.id === Number(addressId)
    );

    if (!address)
      return next(new ApiError(req.i18n.t("user.address.notFound"), 404));

    res.status(200).json({ address });
  };
  setDefaultAddress = async (
    req: IAuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    const addressId = Number(req.params.addressId);

    const user = await this.User.findOne({ filter: { _id: req.user._id } });

    if (!user) return next(new ApiError(req.i18n.t("user.notFound"), 404));

    const addressIndex = user.addresses.findIndex(
      (addr) => addr.id === addressId
    );
    if (addressIndex === -1)
      return next(new ApiError(req.i18n.t("user.address.notFound"), 404));

    const addr = user.addresses[addressIndex];
    if (!addr)
      return next(new ApiError(req.i18n.t("user.address.notFound"), 404));

    if (addr.isDefault)
      return next(
        new ApiError(req.i18n.t("user.address.DefaultAlreadyExists"), 400)
      );

    const checkDefaultAddress = user.addresses.some((address) => {
      return address.isDefault == true;
    });

    if (checkDefaultAddress)
      return next(
        new ApiError(req.i18n.t("user.address.DefaultAddressAlreadyExist"), 409)
      );

    addr.isDefault = true;
    await user.save();

    logAction(entity.User, "set address as default successful", {
      targetId: user._id,
      doneBy: req.user._id,
      ip: req.ip,
      agent: req.headers["user-agent"],
    });

    await cacheHandler.del(`user ${user._id}`);

    res
      .status(200)
      .json({ message: req.i18n.t("user.address.setDefaultSuccess") });
  };
  getDefaultAddress = async (
    req: IAuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    const user = await this.User.findOne({ filter: { _id: req.user._id } });

    if (!user) return next(new ApiError(req.i18n.t("user.notFound"), 404));

    if (!user.addresses)
      return next(new ApiError(req.i18n.t("user.address.notFoundAll"), 404));

    const defaultAddress = user.addresses.find((addr) => addr.isDefault);
    if (!defaultAddress)
      return next(new ApiError(req.i18n.t("user.address.notFound"), 404));

    res.status(200).json({ address: defaultAddress });
  };
}

export default new UserService();
