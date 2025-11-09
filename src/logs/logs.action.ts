import DatabaseService from "../DB/DBservices.js";
import logsModel from "../DB/models/logs.model.js";
import type { entity } from "../globalTypes/globalTypes.js";
import { type ILogMeta, type ILogs } from "./logs.types.js";

const Logs = new DatabaseService<ILogs>(logsModel);

export const logAction = async (
  entityName: entity,
  action: string,
  meta: ILogMeta
) => {
  await Logs.create({
    entity: entityName,
    action,
    meta,
    doneAt: new Date(),
  });
};
