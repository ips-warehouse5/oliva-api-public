import { db } from "../models";
import { Op  } from "sequelize";

const { Files } = db;

const findOneFiles = (args: any) => {
  return Files.findOne({
    ...(args ? { ...args } : {}),
  });
};

const findAllFiles = (args: any) => {
  return Files.findAll({
    ...(args ? { ...args } : {}),
  });
};

const createFiles = (args: any, otherArgs?: any) => {
  return Files.create(
    {
      ...(args ? { ...args } : {}),
    },
    {
      ...(otherArgs ? { ...otherArgs } : {}),
    }
  );
};

const updateFiles = (data: any, args: any) => {
  return Files.update(data, {
    ...(args ? { ...args } : {}),
  });
};

const filesFindAndCountAll = (data: any) => {
  return Files.findAndCountAll({
    ...(data ? { ...data } : {}),
  });
};

const findByUploadedByUserId = (userId: string, args?: any) => {
  return Files.findAll({
    where: {
      uploaded_by_user_id: userId,
    },
    order: [['created_at', 'DESC']],
    ...(args ? { ...args } : {}),
  });
};

const findBySha256 = (sha256: string) => {
  return Files.findOne({
    where: {
      sha256: sha256,
    },
  });
};

const findByMimeType = (mimeType: string, args?: any) => {
  return Files.findAll({
    where: {
      mime_type: mimeType,
    },
    order: [['created_at', 'DESC']],
    ...(args ? { ...args } : {}),
  });
};

const findByVirusScanStatus = (status: string, args?: any) => {
  return Files.findAll({
    where: {
      virus_scan_status: status,
    },
    order: [['created_at', 'DESC']],
    ...(args ? { ...args } : {}),
  });
};

const findBySizeRange = (minSize: number, maxSize: number, args?: any) => {
  return Files.findAll({
    where: {
      size_bytes: {
        [Op.between]: [minSize, maxSize],
      },
    },
    order: [['size_bytes', 'ASC']],
    ...(args ? { ...args } : {}),
  });
};

const findByDateRange = (startDate: Date, endDate: Date, args?: any) => {
  return Files.findAll({
    where: {
      created_at: {
        [Op.between]: [startDate, endDate],
      },
    },
    order: [['created_at', 'DESC']],
    ...(args ? { ...args } : {}),
  });
};

const findWithAssociations = (fileId?: string, args?: any) => {
  const whereCondition = fileId ? { id: fileId } : {};

  return Files.findAll({
    where: whereCondition,
    include: [
      {
        model: db.User,
        as: "uploadedBy",
        attributes: ['id', 'first_name', 'last_name', 'email'],
      },
      {
        model: db.ApplicationDocuments,
        as: "applicationDocuments",
      },
    ],
    order: [['created_at', 'DESC']],
    ...(args ? { ...args } : {}),
  });
};

const findLargeFiles = (minSizeBytes: number = 10000000, args?: any) => {
  return Files.findAll({
    where: {
      size_bytes: {
        [Op.gte]: minSizeBytes,
      },
    },
    order: [['size_bytes', 'DESC']],
    ...(args ? { ...args } : {}),
  });
};

const findInfectedFiles = (args?: any) => {
  return Files.findAll({
    where: {
      virus_scan_status: 'infected',
    },
    include: [
      {
        model: db.User,
        as: "uploadedBy",
        attributes: ['id', 'first_name', 'last_name', 'email'],
      },
    ],
    order: [['created_at', 'DESC']],
    ...(args ? { ...args } : {}),
  });
};

const findPendingScanFiles = (args?: any) => {
  return Files.findAll({
    where: {
      virus_scan_status: {
        [Op.in]: ['unknown', 'scanning'],
      },
    },
    order: [['created_at', 'ASC']],
    ...(args ? { ...args } : {}),
  });
};

const findCleanFiles = (args?: any) => {
  return Files.findAll({
    where: {
      virus_scan_status: 'clean',
    },
    order: [['created_at', 'DESC']],
    ...(args ? { ...args } : {}),
  });
};

const findDuplicateFiles = (args?: any) => {
  return Files.findAll({
    attributes: [
      'sha256',
      [db.Sequelize.fn('COUNT', db.Sequelize.col('id')), 'count'],
      [db.Sequelize.fn('ARRAY_AGG', db.Sequelize.col('id')), 'file_ids'],
    ],
    where: {
      sha256: {
        [Op.ne]: null,
      },
    },
    group: ['sha256'],
    having: db.Sequelize.literal('COUNT(id) > 1'),
    ...(args ? { ...args } : {}),
  });
};

const getTotalStorageUsed = (userId?: string) => {
  const whereCondition = userId ? { uploaded_by_user_id: userId } : {};

  return Files.findOne({
    where: whereCondition,
    attributes: [
      [db.Sequelize.fn('SUM', db.Sequelize.col('size_bytes')), 'total_bytes'],
      [db.Sequelize.fn('COUNT', db.Sequelize.col('id')), 'total_files'],
    ],
  });
};

const countByVirusScanStatus = () => {
  return Files.findAll({
    attributes: [
      'virus_scan_status',
      [db.Sequelize.fn('COUNT', db.Sequelize.col('id')), 'count'],
    ],
    group: ['virus_scan_status'],
  });
};

const bulkCreateFiles = (data: any[], otherArgs?: any) => {
  return Files.bulkCreate(data, {
    ...(otherArgs ? { ...otherArgs } : {}),
  });
};

const deleteByUserId = (userId: string) => {
  return Files.destroy({
    where: {
      uploaded_by_user_id: userId,
    },
  });
};

const findOrphanedFiles = (args?: any) => {
  return Files.findAll({
    include: [
      {
        model: db.ApplicationDocuments,
        as: "applicationDocuments",
        required: false,
      },
    ],
    where: {
      '$applicationDocuments.id$': null,
    },
    order: [['created_at', 'ASC']],
    ...(args ? { ...args } : {}),
  });
};

const findRecentFiles = (limit: number = 10, args?: any) => {
  return Files.findAll({
    order: [['created_at', 'DESC']],
    limit,
    include: [
      {
        model: db.User,
        as: "uploadedBy",
        attributes: ['id', 'first_name', 'last_name', 'email'],
      },
    ],
    ...(args ? { ...args } : {}),
  });
};

export {
  findOneFiles,
  findAllFiles,
  createFiles,
  updateFiles,
  filesFindAndCountAll,
  findByUploadedByUserId,
  findBySha256,
  findByMimeType,
  findByVirusScanStatus,
  findBySizeRange,
  findByDateRange,
  findWithAssociations,
  findLargeFiles,
  findInfectedFiles,
  findPendingScanFiles,
  findCleanFiles,
  findDuplicateFiles,
  getTotalStorageUsed,
  countByVirusScanStatus,
  bulkCreateFiles,
  deleteByUserId,
  findOrphanedFiles,
  findRecentFiles,
};