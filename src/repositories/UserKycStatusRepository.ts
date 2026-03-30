import { db } from "../models";
import { Op } from "sequelize";

const { UserKycStatus } = db;

const findOneUserKycStatus = (args: any) => {
  return UserKycStatus.findOne({
    ...(args ? { ...args } : {}),
  });
};

const findAllUserKycStatus = (args: any) => {
  return UserKycStatus.findAll({
    ...(args ? { ...args } : {}),
  });
};

const createUserKycStatus = (args: any, otherArgs?: any) => {
  return UserKycStatus.create(
    {
      ...(args ? { ...args } : {}),
    },
    {
      ...(otherArgs ? { ...otherArgs } : {}),
    }
  );
};

const updateUserKycStatus = (data: any, args: any) => {
  return UserKycStatus.update(data, {
    ...(args ? { ...args } : {}),
  });
};

const upsertUserKycStatus = (data: any, otherArgs?: any) => {
  return UserKycStatus.upsert(
    {
      ...(data ? { ...data } : {}),
    },
    {
      ...(otherArgs ? { ...otherArgs } : {}),
    }
  );
};

const userKycStatusFindAndCountAll = (data: any) => {
  return UserKycStatus.findAndCountAll({
    ...(data ? { ...data } : {}),
  });
};

const findUserKycStatusWithVerification = (userId: string) => {
  return UserKycStatus.findOne({
    where: { user_id: userId },
    include: [
      {
        model: db.User,
        as: "user",
        attributes: ["id", "email", "first_name", "last_name"],
      },
      {
        model: db.KycVerification,
        as: "last_verification",
        include: [
          {
            model: db.KycComponent,
            as: "components",
          },
        ],
      },
    ],
  });
};

const findExpiredKycStatuses = () => {
  return UserKycStatus.findAll({
    where: {
      status: "passed",
      expires_at: {
        [Op.lt]: new Date(),
      },
    },
  });
};

const findKycStatusesByStatus = (status: string, args?: any) => {
  return UserKycStatus.findAll({
    where: {
      status: status,
    },
    ...(args ? { ...args } : {}),
  });
};

export {
  findOneUserKycStatus,
  findAllUserKycStatus,
  createUserKycStatus,
  updateUserKycStatus,
  upsertUserKycStatus,
  userKycStatusFindAndCountAll,
  findUserKycStatusWithVerification,
  findExpiredKycStatuses,
  findKycStatusesByStatus,
};
