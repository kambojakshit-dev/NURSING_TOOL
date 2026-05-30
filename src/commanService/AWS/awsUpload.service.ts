import {
  PutObjectCommand,
  DeleteObjectCommand,
  GetObjectCommand
} from "@aws-sdk/client-s3";

import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

import { s3Client } from "./awsClient";
import { env } from "../../config/env";

export interface UploadFileInput {
  data: Buffer;
  mimetype: string;
  originalName: string;
}

export interface UploadFileResult {
  fileUrl: string; // now stores S3 KEY
  storedFileName: string;
}

export class AwsUploadService {

  private static buildStoredFileName(originalName: string): string {
    const timestamp = Date.now();

    const sanitizedName = originalName
      .replace(/ /g, "-")
      .replace(/[()%]/g, "")
      .replace(/%/g, "");

    const dotIndex = sanitizedName.lastIndexOf(".");

    const name =
      dotIndex !== -1
        ? sanitizedName.substring(0, dotIndex)
        : sanitizedName;

    const extension =
      dotIndex !== -1
        ? sanitizedName.substring(dotIndex)
        : "";

    return `${name}_${timestamp}${extension}`;
  }

  static async uploadFile(
    file: UploadFileInput
  ): Promise<UploadFileResult> {

    const storedFileName = this.buildStoredFileName(file.originalName);

    const filePath = `public/${file.mimetype}/${storedFileName}`;
    const key = `${env.AWS_S3_ROOT_PREFIX}/${env.NODE_ENV}/${filePath}`;

    await s3Client.send(
      new PutObjectCommand({
        Bucket: env.AWS_S3_BUCKET,
        Key: key,
        Body: file.data,
        ContentType: file.mimetype
      })
    );

    return {
      fileUrl: key, // 🔥 now returning KEY instead of URL
      storedFileName
    };
  }

  static async updateFile(
    file: UploadFileInput,
    existingKey?: string
  ): Promise<UploadFileResult> {

    if (existingKey) {
      await s3Client.send(
        new DeleteObjectCommand({
          Bucket: env.AWS_S3_BUCKET,
          Key: existingKey
        })
      );
    }

    return this.uploadFile(file);
  }

  static async deleteFile(s3Key: string): Promise<void> {
    await s3Client.send(
      new DeleteObjectCommand({
        Bucket: env.AWS_S3_BUCKET,
        Key: s3Key
      })
    );
  }

  static async getSignedUrl(
    s3Key: string,
    expiresIn = 60 * 60
  ): Promise<string | null> {

    if (!s3Key) return null;

    const command = new GetObjectCommand({
      Bucket: env.AWS_S3_BUCKET,
      Key: s3Key
    });

    return getSignedUrl(s3Client, command, { expiresIn });
  }

  static async getFileBuffer(
    s3Key: string
  ): Promise<Buffer | null> {

    try {
      const command = new GetObjectCommand({
        Bucket: env.AWS_S3_BUCKET,
        Key: s3Key
      });

      const response = await s3Client.send(command);

      const stream = response.Body as NodeJS.ReadableStream;

      const chunks: Buffer[] = [];

      for await (const chunk of stream) {
        chunks.push(chunk as Buffer);
      }

      return Buffer.concat(chunks);

    } catch (error) {
      console.error("S3 buffer fetch error:", error);
      return null;
    }
  }
}