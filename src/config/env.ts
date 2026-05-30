import dotenv from "dotenv";

dotenv.config();

export const env = {
  PORT: process.env.PORT || "3000",
  NODE_ENV: process.env.NODE_ENV || "development",
  MONGO_URL: process.env.MONGO_URI || "",
  BACKEND_ORIGIN: process.env.BACKEND_ORIGIN || "",
  SWAGGER_SERVER_URL: process.env.SWAGGER_SERVER_URL || "",
  PFT_BASE_URL: process.env.PFT_BASE_URL || "",
  PFT_API_USERNAME: process.env.PFT_API_USERNAME || "",
  PFT_API_PASSWORD: process.env.PFT_API_PASSWORD || "",
  SCREENING_BASE_URL: process.env.SCREENING_BASE_URL || "",
  SCREENING_API_USERNAME: process.env.SCREENING_API_USERNAME || "",
  SCREENING_API_PASSWORD: process.env.SCREENING_API_PASSWORD || "",
  JWT_ACCESS_SECRET: process.env.JWT_ACCESS_SECRET || "",
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET || "",
  JWT_ACCESS_EXPIRY: process.env.JWT_ACCESS_EXPIRY || "",
  JWT_REFRESH_EXPIRY: process.env.JWT_REFRESH_EXPIRY || "",
  JWT_ISSUER: process.env.JWT_ISSUER || "",
  SMTP_HOST: process.env.SMTP_HOST || "",
  SMTP_PORT: Number(process.env.SMTP_PORT) || 587,
  SMTP_USER: process.env.SMTP_USER || "",
  SMTP_PASS: process.env.SMTP_PASS || "",
  MAIL_FROM: process.env.MAIL_FROM || "",
  /* AWS */
  AWS_REGION: process.env.AWS_REGION || "",
  AWS_ACCESS_KEY: process.env.AWS_ACCESS_KEY || "",
  AWS_SECRET_ACCESS_KEY: process.env.AWS_SECRET_ACCESS_KEY || "",
  AWS_S3_BUCKET: process.env.AWS_S3_BUCKET || "",
  AWS_S3_ROOT_PREFIX: process.env.AWS_S3_ROOT_PREFIX!,
  AI_PDPM_PROMPT_VERSION: process.env.AI_PDPM_PROMPT_VERSION as string || "",
  GEMINI_API_KEY: process.env.GEMINI_API_KEY || "",
};
