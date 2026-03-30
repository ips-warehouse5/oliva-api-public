import { db } from "../models";

const { AdminNote } = db;

const findOneAdminNote = (args: any) => {
  return AdminNote.findOne({
    ...(args ? { ...args } : {}),
  });
};

const findAdminNotesByProcess = (processId: string) => {
  return AdminNote.findAll({
    where: { closing_process_id: processId },
  });
};

const findAllAdminNotes = (args: any) => {
  return AdminNote.findAll({
    ...(args ? { ...args } : {}),
  });
};

const createAdminNote = (args: any, otherArgs?: any) => {
  return AdminNote.create(
    {
      ...(args ? { ...args } : {}),
    },
    {
      ...(otherArgs ? { ...otherArgs } : {}),
    }
  );
};

const bulkCreateAdminNotes = (rows: any[], otherArgs?: any) => {
  return AdminNote.bulkCreate(rows, { ...(otherArgs ? { ...otherArgs } : {}) });
};

const updateAdminNote = (data: any, args: any) => {
  return AdminNote.update(data, {
    ...(args ? { ...args } : {}),
  });
};

export {
  findOneAdminNote,
  findAdminNotesByProcess,
  findAllAdminNotes,
  createAdminNote,
  bulkCreateAdminNotes,
  updateAdminNote,
};
