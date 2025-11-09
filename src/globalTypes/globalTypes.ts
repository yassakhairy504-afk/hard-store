import type { Request } from "express";
import type {
  Document,
  FilterQuery,
  PopulateOptions,
  Types,
  UpdateQuery,
} from "mongoose";

export enum entity {
  User = "User",
  Product = "Product",
  Order = "Order",
  Category = "Category",
  SubCategory = "SubCategory",
  Brand = "Brand",
  Review = "Review",
}

export interface IError {
  message: string;
  statusCode: number;
  stack?: string;
  cause: number;
}

export interface IFindOptions<TDocument> {
  filter?: FilterQuery<TDocument>;
  select?: string;
  sort?: string;
  page?: number;
  populate?: PopulateOptions[];
}

export interface IFindOneOptions<T> {
  filter?: FilterQuery<T>;
  select?: string;
  populate?: PopulateOptions[];
}

export interface IFindOneAndUpdate<T> {
  filter?: FilterQuery<T>;
  update: UpdateQuery<T>;
  select?: string;
  populate?: PopulateOptions[];
}

export class UserRoles {
  static readonly USER = "user";
  static readonly ADMIN = "admin";
}

export const SuperAdmin = "SuperAdmin";

export enum providers {
  system = "System",
  google = "Google",
}

export enum OtpType {
  register = "Confirm Email",
  login = "Confirm login",
  forgotPassword = "Confirm forgot Password",
  loginWithGoogle = "Login with Google",
}

export interface IOtp {
  code: string;
  expiresIn: Date;
  type: OtpType;
  countOfSentCode: number;
  waitingTime?: Date;
  lastSentCount?: number;
  _id?: Types.ObjectId;
}

export enum addressTypes {
  home = "Home",
  work = "Work",
}

export interface IAddress {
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
  isDefault: boolean;
  addressTypes: addressTypes;
}

export interface IUser extends Document {
  _id: Types.ObjectId;
  fullName: string;
  email: string;
  userName?: string;
  profilePic: {
    secure_url: string;
    public_id: string;
  };
  password: string;
  isConfirmed: boolean;
  isBlocked: boolean;
  isDeleted: boolean;
  provider: providers;
  role: UserRoles;
  addresses: IAddress[];
  addedAdminBy?: Types.ObjectId | null;
  addedAdminAt?: Date | null;
  changeCredentialTime?: Date | null;
  OTP?: IOtp | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface emailOptions {
  to: string;
  subject: string;
  html: string;
}

export interface IAuthRequest extends Request {
  user: IUser;
}

export interface IUploadFilesRequest extends Request {
  file?: Express.Multer.File;
  files?: Express.Multer.File[];
}
