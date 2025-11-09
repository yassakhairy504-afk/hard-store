import joi from "joi";
import { generalFields } from "../../middlewares/validation.middleware.js";

export const changeNameSchema = {
  body: joi
    .object({
      fullName: generalFields.name.required(),
    })
    .required(),
};

export const changePasswordSchema = {
  body: joi
    .object({
      currentPassword: generalFields.password.required(),
      password: generalFields.password.required(),
      confirmPassword: generalFields.confirmPassword.required(),
    })
    .required(),
};

export const changeProfilePicSchema = {
  file: generalFields.fileObject.required(),
};

export const addAddressSchema = {
  body: joi
    .object({
      firstName: generalFields.name.required(),
      lastName: generalFields.name.required(),
      theBuilding: generalFields.name.optional(),
      apartmentNumber: joi.number().optional(),
      floor: generalFields.name.optional(),
      fullAddress: generalFields.address.required(),
      distinctiveMark: generalFields.address.optional(),
      mobileNumber: generalFields.mobileNumber.required(),
      governorate: generalFields.name.required(),
      city: generalFields.name.required(),
      addressTypes: generalFields.addressTypes.required(),
    })
    .required(),
};
export const updateAddressSchema = {
  params: joi
    .object({
      id: joi.number().required(),
    })
    .required(),
  body: joi
    .object({
      firstName: generalFields.name,
      lastName: generalFields.name,
      theBuilding: generalFields.name,
      apartmentNumber: joi.number(),
      floor: generalFields.name,
      fullAddress: generalFields.address,
      distinctiveMark: generalFields.address,
      mobileNumber: generalFields.mobileNumber,
      governorate: generalFields.name,
      city: generalFields.name,
      addressTypes: generalFields.addressTypes,
    })
    .required(),
};

export const getAddressSchema = {
  params: joi
    .object({
      addressId: joi.number().required(),
    })
    .required(),
};
