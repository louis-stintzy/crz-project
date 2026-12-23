import {
  GetObjectCommand,
  PutObjectCommand,
  DeleteObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { s3Client } from '../../config/s3';
import { env } from '../../config/env';

interface UploadObjectParams {
  key: string;
  body: Buffer;
  contentType: string;
}

const generatePresignedGetUrl = async (
  key: string,
  expiresIn: number
): Promise<string> => {
  const command = new GetObjectCommand({
    Bucket: env.S3_BUCKET_NAME,
    Key: key,
  });

  return getSignedUrl(s3Client, command, {
    expiresIn,
  });
};

const uploadObject = async ({
  key,
  body,
  contentType,
}: UploadObjectParams): Promise<void> => {
  const command = new PutObjectCommand({
    Bucket: env.S3_BUCKET_NAME,
    Key: key,
    Body: body,
    ContentType: contentType,
  });

  await s3Client.send(command);
};

const deleteObject = async (key: string): Promise<void> => {
  const command = new DeleteObjectCommand({
    Bucket: env.S3_BUCKET_NAME,
    Key: key,
  });

  await s3Client.send(command);
};

export const s3Service = {
  generatePresignedGetUrl,
  uploadObject,
  deleteObject,
};
