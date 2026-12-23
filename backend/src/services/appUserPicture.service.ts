import { randomUUID } from 'node:crypto';
import { ConflictError, NotFoundError } from '../errors/AppError';
import { appUserRepository } from '../repositories/appUser.repository';
import { AppUserId } from '../types/appUser.types';
import { processProfilePicture } from './storage/profilePicture.service';
import { s3Service } from './storage/s3.service';

const PICTURE_URL_EXPIRATION_SECONDS = 15 * 60;

interface ProfilePictureUrl {
  url: string | null;
  expiresAt: string | null;
}

const getPictureUrl = async (userId: AppUserId): Promise<ProfilePictureUrl> => {
  const user = await appUserRepository.findById(userId);
  if (!user) throw new NotFoundError('app_user', userId);
  if (!user.picture_key) {
    return {
      url: null,
      expiresAt: null,
    };
  }

  const url = await s3Service.generatePresignedGetUrl(
    user.picture_key,
    PICTURE_URL_EXPIRATION_SECONDS
  );

  return {
    url,
    expiresAt: new Date(
      Date.now() + PICTURE_URL_EXPIRATION_SECONDS * 1000
    ).toISOString(),
  };
};

const upload = async (userId: AppUserId, input: Buffer): Promise<void> => {
  const user = await appUserRepository.findById(userId);
  if (!user) throw new NotFoundError('app_user', userId);

  const picture = await processProfilePicture(input);
  const key = `users/${userId}/profile/${randomUUID()}.webp`;

  await s3Service.uploadObject({
    key,
    body: picture.buffer,
    contentType: picture.contentType,
  });

  // Update the database. If it fails, delete the newly uploaded object.
  try {
    const updatedUser = await appUserRepository.updatePictureKey(
      userId,
      key,
      user.picture_key
    );

    if (!updatedUser) {
      throw new ConflictError(
        'User was deleted or profile picture changed during upload'
      );
    }
  } catch (error) {
    try {
      await s3Service.deleteObject(key);
    } catch (cleanupError) {
      console.error('Failed to clean up uploaded S3 object:', cleanupError);
    }

    throw error;
  }

  // The new picture is now referenced in the database.
  // Delete the previous object if one existed.
  if (user.picture_key) {
    try {
      await s3Service.deleteObject(user.picture_key);
    } catch (cleanupError) {
      console.error('Failed to delete previous profile picture:', cleanupError);
    }
  }
};

const remove = async (userId: AppUserId): Promise<void> => {
  const user = await appUserRepository.findById(userId);
  if (!user) throw new NotFoundError('app_user', userId);

  // No picture to remove.
  if (!user.picture_key) return;

  // Clear the database reference first.
  const updatedUser = await appUserRepository.updatePictureKey(
    userId,
    null,
    user.picture_key
  );

  if (!updatedUser) {
    throw new ConflictError(
      'User was deleted or profile picture changed during deletion'
    );
  }

  // The picture is no longer referenced by the user.
  try {
    await s3Service.deleteObject(user.picture_key);
  } catch (cleanupError) {
    console.error('Failed to delete profile picture from S3:', cleanupError);
  }
};

export const appUserPictureService = {
  getPictureUrl,
  upload,
  remove,
};
