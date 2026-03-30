import { Request, Response, NextFunction } from "express";
import multer from "multer";
import { S3Client } from "@aws-sdk/client-s3";
import multerS3 from "multer-s3";
import { extname } from "path";
import envs from "./envConfig";
import generalResponse from "../helpers/generalResponse";

// Configure S3 Client
const s3Client = new S3Client({
  region: envs.AWS_REGION,
  credentials: {
    accessKeyId: envs.AWS_ACCESS_KEY_ID,
    secretAccessKey: envs.AWS_SECRET_ACCESS_KEY,
  },
});

const BUCKET_NAME = envs.AWS_S3_BUCKET;

// Helper function to determine the appropriate S3 folder path
const getS3FolderPath = (fieldname: string): string => {
  if (fieldname.includes("profile_picture")) {
    return `profile_picture/`;
  } else {
    return `${fieldname}/`;
  }
};

// Configure storage
const s3Storage = multerS3({
  s3: s3Client,
  bucket: BUCKET_NAME,
  acl: "private",
  metadata: (req, file, cb) => {
    cb(null, { fieldName: file.fieldname });
  },
  key: (req: Request, file, cb) => {
    const folderPath = getS3FolderPath(file.fieldname);
    const filename = `${Date.now()}_${file.fieldname}_${req?.files?.length ?? 1
      }_${extname(file.originalname)}`;
    req.body[file.fieldname] = `${folderPath}${filename}`;
    cb(null, `${folderPath}${filename}`);
  },
});

// File type checker
const checkFileType = (
  file: Express.Multer.File,
  cb: multer.FileFilterCallback,
  fileType: string[]
) => {
  if (fileType.length > 0) {
    if (fileType.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(
        new Error(
          `Only${fileType.map(
            (type) => ` ${type.replace("image/", ".")}`
          )} file format allowed!`
        )
      );
    }
  } else {
    cb(null, true);
  }
};

// Export the multer configuration as middleware
// Common file type configurations
export const IMAGE_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/gif",
  "image/webp",
  "image/svg+xml",
];
export const DOCUMENT_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];
export const VIDEO_TYPES = ["video/mp4", "video/avi", "video/mov", "video/wmv"];

// Pre-configured multer instances for common use cases
export const imageUploadConfig = () => multerInterceptorConfig(IMAGE_TYPES, 5); // 5MB limit
export const documentUploadConfig = () =>
  multerInterceptorConfig(DOCUMENT_TYPES, 10); // 10MB limit
export const videoUploadConfig = () =>
  multerInterceptorConfig(VIDEO_TYPES, 100); // 100MB limit

export const multerInterceptorConfig = (
  filetype: string[] = [],
  filesize: number | null = null
) => {
  const upload = multer({
    storage: s3Storage,
    limits: {
      fileSize: filesize ? filesize * 1024 * 1024 : undefined,
    },
    fileFilter: (req, file, cb) => {
      checkFileType(file, cb, filetype);
    },
  }).any();

  // Return middleware function
  return (req: Request, res: Response, next: NextFunction) => {
    upload(req, res, (err) => {
      if (err) {
        console.log("Multer error:", err);

        if (err instanceof multer.MulterError) {
          return generalResponse(res, null, err.message, "error", 400);
        }
        return generalResponse(res, null, err.message, "error", 500);
      }
      next();
    });
  };
};

// Simple multer config - just memory storage
export const multerInterceptorConfigSingleImageUpload = (
  filetype: string[] = [],
  filesize: number | null = null
) => {
  const upload = multer({
    storage: multer.memoryStorage(), // Just store in memory
    limits: {
      fileSize: filesize ? filesize * 1024 * 1024 : undefined,
    },
    fileFilter: (req, file, cb) => {
      checkFileType(file, cb, filetype);
    },
  }).single("image");

  return (req: Request, res: Response, next: NextFunction) => {
    upload(req, res, (err) => {
      if (err) {
        console.log("Multer error:", err);
        if (err instanceof multer.MulterError) {
          return generalResponse(res, null, err.message, "error", 400);
        }
        return generalResponse(res, null, err.message, "error", 500);
      }
      next();
    });
  };
};

// Profile picture specific multer config
export const multerInterceptorConfigProfilePicture = (
  filetype: string[] = [],
  filesize: number | null = null
) => {
  const upload = multer({
    storage: multer.memoryStorage(), // Just store in memory
    limits: {
      fileSize: filesize ? filesize * 1024 * 1024 : undefined,
    },
    fileFilter: (req, file, cb) => {
      checkFileType(file, cb, filetype);
    },
  }).single("profile_picture");

  return (req: Request, res: Response, next: NextFunction) => {
    upload(req, res, (err) => {
      if (err) {
        console.log("Multer error:", err);
        if (err instanceof multer.MulterError) {
          return generalResponse(res, null, err.message, "error", 400);
        }
        return generalResponse(res, null, err.message, "error", 500);
      }
      next();
    });
  };
};


export const multerInterceptorConfigAreaFacilityPhoto = (
  filetype: string[] = [],
  filesize: number | null = null
) => {
  const upload = multer({
    storage: multer.memoryStorage(), // Just store in memory
    limits: {
      fileSize: filesize ? filesize * 1024 * 1024 : undefined,
    },
    fileFilter: (req, file, cb) => {
      checkFileType(file, cb, filetype);
    },
  }).single("photo_url");

  return (req: Request, res: Response, next: NextFunction) => {
    upload(req, res, (err) => {
      if (err) {
        console.log("Multer error:", err);
        if (err instanceof multer.MulterError) {
          return generalResponse(res, null, err.message, "error", 400);
        }
        return generalResponse(res, null, err.message, "error", 500);
      }
      next();
    });
  };
};

// Mask file upload config - for manual mask files
export const multerMaskUploadConfig = (
  filetype: string[] = [],
  filesize: number | null = null
) => {
  const upload = multer({
    storage: multer.memoryStorage(), // Just store in memory
    limits: {
      fileSize: filesize ? filesize * 1024 * 1024 : undefined,
    },
    fileFilter: (req, file, cb) => {
      checkFileType(file, cb, filetype);
    },
  }).single("mask");

  return (req: Request, res: Response, next: NextFunction) => {
    upload(req, res, (err) => {
      if (err) {
        console.log("Multer error:", err);
        if (err instanceof multer.MulterError) {
          return generalResponse(res, null, err.message, "error", 400);
        }
        return generalResponse(res, null, err.message, "error", 500);
      }
      next();
    });
  };
};

// Document upload multer config for user documents
export const multerInterceptorConfigDocument = (
  filetype: string[] = [],
  filesize: number | null = null
) => {
  const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
      fileSize: filesize ? filesize * 1024 * 1024 : undefined,
    },
    fileFilter: (req, file, cb) => {
      checkFileType(file, cb, filetype);
    },
  }).single("file");

  return (req: Request, res: Response, next: NextFunction) => {
    upload(req, res, (err) => {
      if (err) {
        console.log("Multer error:", err);
        if (err instanceof multer.MulterError) {
          return generalResponse(res, null, err.message, "error", 400);
        }
        return generalResponse(res, null, err.message, "error", 500);
      }
      next();
    });
  };
};

// Export S3 client and bucket name for direct usage
export { s3Client, BUCKET_NAME };


const PROPERTY_FIELD_CONFIG = {
  photos: {
    types: IMAGE_TYPES,
    maxCount: 10,
  },
  video_links: {
    types: VIDEO_TYPES,
    maxCount: 3,
  },
  floorplans: {
    types: [...IMAGE_TYPES, "application/pdf"],
    maxCount: 5,
  },
  investment_memo: {
    types: ["application/pdf"],
    maxCount: 1,
  },
};


const fieldWiseFileFilter = (
  req: Request,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback
) => {
  const config = PROPERTY_FIELD_CONFIG[file.fieldname as keyof typeof PROPERTY_FIELD_CONFIG];

  if (!config) {
    return cb(new Error(`Unexpected field: ${file.fieldname}`));
  }

  if (!config.types.includes(file.mimetype)) {
    return cb(
      new Error(
        `Invalid file type for ${file.fieldname}. Allowed: ${config.types.join(", ")}`
      )
    );
  }

  cb(null, true);
};


export const multerInterceptorConfigPropertyMediaUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 100 * 1024 * 1024, // global max (per file)
  },
  fileFilter: fieldWiseFileFilter,
}).fields([
  { name: "photos", maxCount: 10 },
  { name: "video_links", maxCount: 10 },
  { name: "floorplans", maxCount: 10 },
  { name: "investment_memo", maxCount: 10 },
]);
