import express, { Application } from "express";
import { config } from "dotenv";
import cors from "cors";
import path from "path";
import { engine } from "express-handlebars";
import swaggerUi from "swagger-ui-express";
import generalResponse from "./helpers/generalResponse";
import { initializePassport } from "./helpers/passportInitialize";
import morgan from "morgan";
import { connectDB, closeConnectionDB } from "./models";
import swaggerSpec, { swaggerUiOptions } from "./utils/swagger";
import languageExtractionMiddleware from "./middlewares/languageExtraction";

declare module "express" {
  interface Request {
    user: RequestUserType | undefined;
    files: Array<Express.Multer.File>;
  }
}

require("./crons/index");
config();
const app: Application = express();
const port = process.env.PORT || 8000;

// Middleware
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header(
    "Access-Control-Allow-Methods",
    "GET, POST, PUT, DELETE, OPTIONS, PATCH"
  );
  res.header(
    "Access-Control-Allow-Headers",
    "Content-Type, Authorization, X-Api-Key, X-Amz-Date, X-Amz-Security-Token, X-Amz-User-Agent, X-Amzn-Trace-Id, access-control-allow-origin"
  );
  res.header("Access-Control-Allow-Credentials", "true");
  next();
});

app.use(cors({ origin: "*" }));

app.use(morgan("dev"));
// console.log("Static files path:", path.join(__dirname, "../public"));
// app.use(express.static(path.join(__dirname, "../public")));
const publicPath = path.join(process.cwd(), "public");
console.log("Static files path:", publicPath);
app.use(express.static(publicPath));

app.use(express.urlencoded({ extended: true, limit: "50mb" }));
app.use(express.json({ limit: "50mb" }));
app.use(initializePassport().initialize());

// Handlebars engine setup
app.engine(
  "hbs",
  engine({
    extname: ".hbs",
    defaultLayout: false,
  })
);
app.set("view engine", "hbs");
app.set("views", path.join(__dirname, "helpers", "templates"));
app.use(languageExtractionMiddleware);
// Import routes
import { routes } from "./routes/index";
import { RequestUserType } from "./types/users";

app.use(
  "/api-docs",
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec, swaggerUiOptions)
);

// Swagger JSON endpoint
app.get("/api-docs.json", (_req, res) => {
  res.setHeader("Content-Type", "application/json");
  res.send(swaggerSpec);
});

// API routes
app.use("/api/v1", routes);

const { queue: qInstance, rabbitMQ } = require("./utils/queueConfig");

export const queue = qInstance;

// 404 handler
app.use((_, res) => {
  return generalResponse(res, null, "Not found", "error", 404);
});

const http = require("http").Server(app);

async function startServer() {
  try {
    await connectDB();
    console.log("✅ Database connected successfully");
  } catch (error: any) {
    console.warn(
      "⚠️  Database connection failed, starting server without DB:",
      error.message
    );
  }

  http.listen(port, () => {
    console.log(`🚀 Server running on port ${port}`);
    console.log(`📚 Environment: ${process.env.NODE_ENV || "development"}`);
    console.log(`📖 API Documentation: http://localhost:${port}/api-docs`);
    console.log(`🔗 API JSON Schema: http://localhost:${port}/api-docs.json`);
  });
}

if (require.main === module) {
  startServer();
}

process.on("SIGINT", async () => {
  console.log("Received SIGINT. Shutting down gracefully...");
  await closeConnectionDB();
  process.exit(0);
});

process.on("SIGTERM", async () => {
  console.log("Received SIGTERM. Shutting down gracefully...");
  await closeConnectionDB();
  process.exit(0);
});
