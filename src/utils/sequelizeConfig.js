require("dotenv").config();

// Check if DATABASE_URL contains AWS RDS host or if NODE_ENV requires SSL
const isAWSRDS = process.env.DATABASE_URL?.includes('rds.amazonaws.com');
const isSSL = process.env.NODE_ENV === "production" || process.env.NODE_ENV === "uat" || isAWSRDS;


const baseConfig = {
  use_env_variable: "DATABASE_URL",
  dialect: "postgres",
  logging: false,
  warnings: false,
  pool: { max: 100, min: 0, acquire: 60000, idle: 30000 },
  dialectOptions: {
    idle_in_transaction_session_timeout: 60000,
    idle_session_timeout: 30000,
    ...(isSSL && {
      ssl: {
        require: true,
        rejectUnauthorized: false,
      },
    }),
  },
};

module.exports = {
  development: {
    ...baseConfig,
  },
  staging: {
    ...baseConfig,
  },
  uat: {
    ...baseConfig,
  },
  production: {
    ...baseConfig,
  },
};
