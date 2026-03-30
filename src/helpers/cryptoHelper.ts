import crypto from "crypto";
import envs from "../utils/envConfig";

const ALGORITHM = "aes-256-gcm";
const KEY = Buffer.from(envs.TOTP_ENCRYPTION_KEY as string, "hex");

console.log("KEY", KEY, KEY.length);
if (!KEY || KEY.length !== 32) {
  throw new Error("TOTP encryption key must be 32 bytes");
}

export const encryptSecret = (plainText: string) => {
  const iv = crypto.randomBytes(12); // 12 bytes nonce for GCM
  const cipher = crypto.createCipheriv(ALGORITHM, Buffer.from(KEY), iv);

  const encrypted = Buffer.concat([
    cipher.update(plainText, "utf8"),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();

  return {
    ciphertext: encrypted.toString("hex"),
    iv: iv.toString("hex"),
    tag: tag.toString("hex"),
  };
};

export const decryptSecret = (encryptedData: {
  ciphertext: string;
  iv: string;
  tag: string;
}) => {
  const decipher = crypto.createDecipheriv(
    ALGORITHM,
    Buffer.from(KEY),
    Buffer.from(encryptedData.iv, "hex")
  );
  decipher.setAuthTag(Buffer.from(encryptedData.tag, "hex"));

  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(encryptedData.ciphertext, "hex")),
    decipher.final(),
  ]);

  return decrypted.toString("utf8");
};
