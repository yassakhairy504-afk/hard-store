import { model, Schema } from "mongoose";
import type { ILogs } from "../../logs/logs.types.js";
import { entity } from "../../globalTypes/globalTypes.js";

const LogsSchema = new Schema<ILogs>(
  {
    entity: {
      type: String,
      enum: Object.values(entity),
      required: true,
    },
    action: {
      type: String,
      required: true,
    },
    doneAt: {
      type: Date,
      default: Date.now(),
    },
    meta: {
      type: Object,
      default: {},
    },
  },
  {
    timestamps: true,
  }
);

const logsModel = model<ILogs>("Logs", LogsSchema);

export default logsModel;
