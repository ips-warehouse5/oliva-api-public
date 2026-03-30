import {
    S3Client,
    PutObjectCommand,
    DeleteObjectCommand,
    GetObjectCommand,
} from "@aws-sdk/client-s3";
import { createHash } from "crypto";
import envs from "@/utils/envConfig";
import { PassThrough } from "stream";
import axios from "axios";
import mime from "mime-types";
import os from "os";
import fs from "fs";
import path from "path";

/**
 * Single reusable S3 client
 * Uses IAM role if available, otherwise env keys
 */
export const s3Client = new S3Client({
    region: envs.AWS_REGION,
    credentials: envs.AWS_ACCESS_KEY_ID
        ? {
            accessKeyId: envs.AWS_ACCESS_KEY_ID,
            secretAccessKey: envs.AWS_SECRET_ACCESS_KEY,
        }
        : undefined, // IAM role
});

/**
 * Upload file to S3 (PRIVATE)
 */
export const uploadToS3 = async (
    params: {
        fileBuffer: Buffer;
        mimeType: string;
        originalName: string;
        keyPrefix: string; // e.g. developer_profile_picture/{developerId}
    }
): Promise<{ storage_uri: string; sha256: string }> => {
    const timestamp = Date.now();
    const key = `${params.keyPrefix}/${timestamp}_${params.originalName}`;

    // SHA256 hash
    const hash = createHash("sha256");
    hash.update(`${params.fileBuffer}${key}`);
    const sha256 = hash.digest("hex");

    const command = new PutObjectCommand({
        Bucket: envs.AWS_S3_BUCKET,
        Key: key,
        Body: params.fileBuffer,
        ContentType: params.mimeType,
    });

    await s3Client.send(command);

    return {
        storage_uri: key,
        sha256,
    };
};



export async function uploadFromUrlToS3(params: {
    url: string;
    keyPrefix: string;
}): Promise<{
    storage_uri: string;
    sha256: string;
    original_name: string;
    mime_type: string;
    size_bytes: number;
}> {
    // 1️⃣ Determine original filename from URL
    let originalName = path.basename(params.url.split("?")[0]);
    if (!originalName) originalName = "file";

    // 2️⃣ Download to temp file
    const tempFilePath = path.join(os.tmpdir(), `${Date.now()}-${originalName}`);
    const writer = fs.createWriteStream(tempFilePath);

    const hash = createHash("sha256");


    const response = await axios.get(params.url, {
        responseType: "stream",
        timeout: 30000,
    });

    // Pipe through hash calculation and write to temp file
    await new Promise<void>((resolve, reject) => {
        response.data.on("data", (chunk: Buffer) => hash.update(chunk));
        response.data.pipe(writer);
        writer.on("finish", resolve);
        writer.on("error", reject);
        response.data.on("error", reject);
    });

    // 3️⃣ Get file size
    const stats = fs.statSync(tempFilePath);
    const sizeBytes = stats.size;

    // 4️⃣ Determine MIME type
    let mimeType = response.headers["content-type"] || mime.lookup(tempFilePath) || "application/octet-stream";

    // 5️⃣ Determine file extension if missing
    const ext = path.extname(originalName) || `.${mime.extension(mimeType) || "bin"}`;
    if (!originalName.includes(".")) originalName += ext;

    // 6️⃣ Upload to S3 using stream
    const timestamp = Date.now();
    const key = `${params.keyPrefix}/${timestamp}_${originalName}`;
    const readStream = fs.createReadStream(tempFilePath);
    hash.update(`${params.url}${key}`);
    const sha256 = hash.digest("hex");

    await s3Client.send(
        new PutObjectCommand({
            Bucket: envs.AWS_S3_BUCKET,
            Key: key,
            Body: readStream,
            ContentType: mimeType,
            ContentLength: sizeBytes, // Required for large files
        })
    );

    // 7️⃣ Cleanup temp file
    fs.unlinkSync(tempFilePath);

    return {
        storage_uri: key,
        sha256: sha256,
        original_name: originalName,
        mime_type: mimeType,
        size_bytes: sizeBytes,
    };
}

export const normalizeS3Key = (path: string): string => {
    return decodeURIComponent(path.replace(/^\/+/, ""));
};

/**
 * Delete file from S3
 */
export const deleteFromS3 = async (storageUri: string): Promise<void> => {
    if (!storageUri) return;
    const normalizedKey = normalizeS3Key(storageUri);

    const command = new DeleteObjectCommand({
        Bucket: envs.AWS_S3_BUCKET,
        Key: normalizedKey,
    });

    await s3Client.send(command);
};

// /**
//  * Generate signed URL for PRIVATE objects
//  */
// export const getSignedS3Url = async (
//   storageUri: string,
//   expiresInSeconds = 3600
// ): Promise<string> => {
//   const command = new GetObjectCommand({
//     Bucket: envs.AWS_S3_BUCKET,
//     Key: storageUri,
//   });

//   return await getSignedUrl(s3Client, command, {
//     expiresIn: expiresInSeconds,
//   });
// };

/**
 * Generate PUBLIC CDN URL (ONLY if bucket policy allows)
 */
export const getPublicS3Url = (storageUri: string): string => {
    return `${envs.AWS_S3_CDN_URL}/${storageUri}`;
};
