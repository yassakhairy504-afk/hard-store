import type { addressTypes } from "../../../globalTypes/globalTypes.js";

export interface IUpdateName {
  fullName: string;
}

export interface IChangePassword {
  currentPassword: string;
  password: string;
  confirmPassword: string;
}

export interface IAddAddress {
  id: number;
  firstName: string;
  lastName: string;
  theBuilding?: string;
  apartmentNumber?: string;
  floor?: string;
  fullAddress: string;
  distinctiveMark?: string;
  mobileNumber: string;
  governorate: string;
  city: string;
  addressTypes: addressTypes;
}
export interface IUpdateAddress {
  id: number;
  firstName: string;
  lastName: string;
  theBuilding?: string;
  apartmentNumber?: string;
  floor?: string;
  fullAddress: string;
  distinctiveMark?: string;
  mobileNumber: string;
  governorate: string;
  city: string;
  addressTypes: addressTypes;
}
