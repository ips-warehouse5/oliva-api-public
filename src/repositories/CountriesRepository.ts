import { db } from "../models";

const { Country } = db;

const findOneCountry = (args: any) => {
  return Country.findOne({
    ...(args ? { ...args } : {}),
  });
};

const findAllCountry = (args: any) => {
  return Country.findAll({
    ...(args ? { ...args } : {}),
  });
};

const createCountry = (args: any, otherArgs?: any) => {
  return Country.create(
    {
      ...(args ? { ...args } : {}),
    },
    {
      ...(otherArgs ? { ...otherArgs } : {}),
    }
  );
};

const updateCountry = (data: any, args: any) => {
  return Country.update(data, {
    ...(args ? { ...args } : {}),
  });
};

const CountryFindAndCountAll = (data: any) => {
  return Country.findAndCountAll({
    ...(data ? { ...data } : {}),
  });
};

export {
  findOneCountry,
  findAllCountry,
  createCountry,
  updateCountry,
  CountryFindAndCountAll,
};
