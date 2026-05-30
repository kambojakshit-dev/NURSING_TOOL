import crypto from "crypto";

const ALGO = "aes-256-gcm";

// 32 bytes (256 bits) key
const KEY = Buffer.from(
  "e4b7c9a1d8f02c7b9a3e1d5f6a9b0c4e7d8a1f2c3b4e5d6a7b8c9d0e1f2a3212",
  "hex"
);

console.log("KEY.length", KEY.length);

export interface EncryptedPayload {
  iv: string;
  tag: string;
  data: string;
}

export const encryptResponsePayload = (data: unknown): EncryptedPayload => {
  const iv = crypto.randomBytes(12);

  const cipher = crypto.createCipheriv(ALGO, KEY, iv);

  const encrypted = Buffer.concat([
    cipher.update(JSON.stringify(data), "utf8"),
    cipher.final(),
  ]);

  return {
    iv: iv.toString("hex"),
    tag: cipher.getAuthTag().toString("hex"),
    data: encrypted.toString("hex"),
  };
};

export const decryptResponsePayload = (payload: EncryptedPayload): unknown => {
  const decipher = crypto.createDecipheriv(
    ALGO,
    KEY,
    Buffer.from(payload.iv, "hex")
  );

  decipher.setAuthTag(Buffer.from(payload.tag, "hex"));

  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(payload.data, "hex")),
    decipher.final(),
  ]);

  return JSON.parse(decrypted.toString("utf8"));
};
