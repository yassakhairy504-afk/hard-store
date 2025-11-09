import { Router } from "express";
import * as userValidation from "./user.validations.js";
import UserService from "./user.service.js";
import { asyncHandler } from "../../middlewares/error.handler.middleware.js";
import { auth } from "../../middlewares/auth.middleware.js";
import { validate } from "../../middlewares/validation.middleware.js";
import {
  allowedfiles,
  filesFilter,
  upload,
} from "../../middlewares/filesUpload.middleware.js";

const userRouter: Router = Router();

userRouter.get("/", auth(), asyncHandler(UserService.getProfile));

userRouter.patch(
  "/changeName",
  auth(),
  validate(userValidation.changeNameSchema),
  asyncHandler(UserService.changeName)
);

userRouter.patch(
  "/changePassword",
  auth(),
  validate(userValidation.changePasswordSchema),
  asyncHandler(UserService.changePassword)
);

userRouter.patch(
  "/changeProfilePic",
  auth(),
  upload.single("profilePic"),
  filesFilter(allowedfiles.image),
  validate(userValidation.changeProfilePicSchema),
  asyncHandler(UserService.changeProfilePic)
);

userRouter.patch(
  "/deleteProfilePic",
  auth(),
  asyncHandler(UserService.deleteProfilePic)
);

userRouter.post(
  "/address/addAddress",
  auth(),
  validate(userValidation.addAddressSchema),
  asyncHandler(UserService.addAddress)
);
userRouter.patch(
  "/address/updateAddress/:id",
  auth(),
  validate(userValidation.updateAddressSchema),
  asyncHandler(UserService.updateAddress)
);
userRouter.delete(
  "/address/deleteAddress/:id",
  auth(),
  validate(userValidation.getAddressSchema),
  asyncHandler(UserService.deleteAddress)
);

userRouter.get(
  "/address/getAddresses",
  auth(),
  asyncHandler(UserService.getAddresses)
);
userRouter.get(
  "/address/getAddress/:addressId",
  auth(),
  validate(userValidation.getAddressSchema),
  asyncHandler(UserService.getAddress)
);

userRouter.patch(
  "/address/setDefault/:addressId",
  auth(),
  validate(userValidation.getAddressSchema),
  asyncHandler(UserService.setDefaultAddress)
);

userRouter.get(
  "/address/getDefaultAddress",
  auth(),
  asyncHandler(UserService.getDefaultAddress)
);

export default userRouter;
