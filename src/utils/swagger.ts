import path from "path";
import swaggerJSDoc from "swagger-jsdoc";
import { SwaggerUiOptions } from "swagger-ui-express";

const swaggerOptions: swaggerJSDoc.Options = {
  swaggerDefinition: {
    openapi: "3.0.3",
    info: {
      title: "Demo API",
      version: "1.0.0",
      description: "Demo API documentation",

      license: {
        name: "ISC",
        url: "https://opensource.org/licenses/ISC",
      },
    },
    servers: [
      {
        url: process.env.API_URL + "/api",
      },
    ],
    security: [
      {
        bearerAuth: [],
      },
    ],
  },
  apis: [path.resolve(__dirname + "/../swaggers/*.yaml")],
};

export const swaggerSpec = swaggerJSDoc(swaggerOptions);

export const swaggerUiOptions: SwaggerUiOptions = {
  customSiteTitle: "Demo API Documentation",
};

export default swaggerSpec;
