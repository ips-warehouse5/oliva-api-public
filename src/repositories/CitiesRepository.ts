import { db } from "../models";

const { City } = db;

const findOneCity = (args: any) => {
  return City.findOne({
    ...(args ? { ...args } : {}),
  });
};

const findAllCity = (args: any) => {
  return City.findAll({
    ...(args ? { ...args } : {}),
  });
};

const createCity = (args: any, otherArgs?: any) => {
  return City.create(
    {
      ...(args ? { ...args } : {}),
    },
    {
      ...(otherArgs ? { ...otherArgs } : {}),
    }
  );
};

const updateCity = (data: any, args: any) => {
  return City.update(data, {
    ...(args ? { ...args } : {}),
  });
};

const CityFindAndCountAll = (data: any) => {
  return City.findAndCountAll({
    ...(data ? { ...data } : {}),
  });
};

export {
  findOneCity,
  findAllCity,
  createCity,
  updateCity,
  CityFindAndCountAll,
};
