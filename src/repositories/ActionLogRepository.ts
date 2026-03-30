import { db } from "../models";

const { ActionLog } = db;

const findOneActionLog = (args: any) => {
  return ActionLog.findOne({
    ...(args ? { ...args } : {}),
  });
};

const findByProcess = (processId: string) => {
  return ActionLog.findAll({
    where: { closing_process_id: processId },
    order: [["created_at", "ASC"]],
  });
};

const findAllActionLogs = (args: any) => {
  return ActionLog.findAll({
    ...(args ? { ...args } : {}),
  });
};

const bulkCreateActionLogs = (rows: any[], otherArgs?: any) => {
  return ActionLog.bulkCreate(rows, { ...(otherArgs ? { ...otherArgs } : {}) });
};

const createActionLog = (args: any, otherArgs?: any) => {
  return ActionLog.create(
    {
      ...(args ? { ...args } : {}),
    },
    {
      ...(otherArgs ? { ...otherArgs } : {}),
    }
  );
};

const updateActionLog = (data: any, args: any) => {
  return ActionLog.update(data, {
    ...(args ? { ...args } : {}),
  });
};

export {
  findOneActionLog,
  findByProcess,
  findAllActionLogs,
  bulkCreateActionLogs,
  createActionLog,
  updateActionLog,
};
