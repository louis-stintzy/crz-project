import { randomUUID } from 'node:crypto';
import { ConflictError, NotFoundError } from '../errors/AppError';
import { appUserRepository } from '../repositories/appUser.repository';
import { AppUserId } from '../types/appUser.types';
import { processProfilePicture } from './storage/profilePicture.service';
import { s3Service } from './storage/s3.service';

const upload = async (userId: AppUserId, input: Buffer): Promise<void> => {
  const user = await appUserRepository.findById(userId);

  if (!user) {
    throw new NotFoundError('app_user', userId);
  }

  const picture = await processProfilePicture(input);

  const key = `users/${userId}/profile/${randomUUID()}.webp`;

  await s3Service.uploadObject({
    key,
    body: picture.buffer,
    contentType: picture.contentType,
  });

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
};

export const appUserPictureService = {
  upload,
};
