import { PutObjectCommand , DeleteObjectCommand , GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { DetectModerationLabelsCommand } from '@aws-sdk/client-rekognition';
import { s3 } from '../cloud.js';
import { v4 as uuidv4 } from 'uuid';

const BUCKET = process.env.AWS_BUCKET_NAME;

// Upload file buffer to S3 
export const uploadToS3 = async (fileBuffer, mimetype, originalName, folder) => {
  const ext = originalName.split('.').pop();
  const s3Key = `${folder}/${uuidv4()}.${ext}`;

  await s3.send(new PutObjectCommand({
    Bucket: BUCKET,
    Key: s3Key,
    Body: fileBuffer,
    ContentType: mimetype,
  }));

  return { s3Key };
};

//  Delete file from S3 
export const deleteFromS3 = async (s3Key) => {
  if (!s3Key) return;
  try {
    await s3.send(new DeleteObjectCommand({
      Bucket: BUCKET,
      Key: s3Key,
    }));
    console.log('✅ S3 file deleted:', s3Key);
  } catch (err) {
    console.error('❌ S3 delete error:', err.message);
  }
};

// Generate presigned URL (time-limited secure download) 
export const getPresignedUrl = async (s3Key, expiresInSeconds = 3600) => {
  const command = new GetObjectCommand({
    Bucket: BUCKET,
    Key: s3Key,
  });
  const url = await getSignedUrl(s3, command, { expiresIn: expiresInSeconds });
  return url;
};
