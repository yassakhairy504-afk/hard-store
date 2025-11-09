import type { Document, Types } from "mongoose";
import type { entity } from "../globalTypes/globalTypes.js";

export interface ILogs extends Document {
  _id: Types.ObjectId;
  entity: entity;
  action: string;
  doneAt: Date;
  meta: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

export interface ILogMeta {
  targetId?: Types.ObjectId | string;
  doneBy?: Types.ObjectId;
  email?: string;
  ip?: string | undefined;
  agent?: string | undefined;
  [key: string]: any;
}
