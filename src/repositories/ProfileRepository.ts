import { db } from "../models";

const { Profile, User } = db;

const isProfileExists = async (args: any) => {
  const profile = await Profile.findOne({
    ...(args ? { ...args } : {}),
  });
  return !!profile;
};

const findOneProfile = (args: any) => {
  return Profile.findOne({
    ...(args ? { ...args } : {}),
    include: [
      {
        model: User,
        as: "user", 
        attributes: ["access_status"],
      },
    ],
  });
};

const findAllProfiles = (args: any) => {
  return Profile.findAll({
    ...(args ? { ...args } : {}),
  });
};

const createProfile = (args: any, otherArgs?: any) => {
  return Profile.create(
    {
      ...(args ? { ...args } : {}),
    },
    {
      ...(otherArgs ? { ...otherArgs } : {}),
    }
  );
};

const updateProfile = (data: any, args: any) => {
  return Profile.update(data, {
    ...(args ? { ...args } : {}),
  });
};

const profileFindAndCountAll = (data: any) => {
  return Profile.findAndCountAll({
    ...(data ? { ...data } : {}),
  });
};

export {
  isProfileExists,
  findOneProfile,
  findAllProfiles,
  createProfile,
  updateProfile,
  profileFindAndCountAll,
};
