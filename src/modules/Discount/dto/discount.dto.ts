import type { Types } from "mongoose";
import type {
  discountOn,
  discountType,
} from "../../Product/types/product.type.js";

export interface ICreateDiscountForProduct {
  productId: Types.ObjectId;
  discountType: discountType;
  discountOn: discountOn;
  discount: number;
  startDate: Date;
  endDate: Date;
}
export interface IUpdateDiscountForProduct {
  productId: Types.ObjectId;
  discountType: discountType;
  discount: number;
  startDate: Date;
  endDate: Date;
}

export interface IDiscountForGroup {
  groupId: Types.ObjectId;
  discountType: discountType;
  discountOn: discountOn;
  discount: number;
  startDate: Date;
  endDate: Date;
}

export interface IAddProductToGroup {
  groupId: Types.ObjectId;
  productId: Types.ObjectId;
  discountOn: discountOn;
}

export interface IDeleteDiscountForGroup {
  groupId: Types.ObjectId;
  discountOn: discountOn;
}
