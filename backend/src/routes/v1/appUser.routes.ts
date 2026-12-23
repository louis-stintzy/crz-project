import { Router } from 'express';
import { validateBody, validateParams } from '../../middlewares/validate';
import { uploadProfilePicture } from '../../middlewares/uploadProfilePicture';
import { appUserController } from '../../controllers/appUser.controller';
import {
  appUserIdParamSchema,
  updateAppUserSchema,
} from '../../schemas/appUser.schema';
import { checkAuth } from '../../middlewares/checkAuth';

// Note: Apply authentication middleware to all routes in this router
const appUserRoutes = Router();
appUserRoutes.use(checkAuth());

// ----- Routes "self" -----
appUserRoutes.get('/me', appUserController.getMe);
appUserRoutes.get('/me/picture-url', appUserController.getMyPictureUrl);
appUserRoutes.post(
  '/me/picture',
  uploadProfilePicture,
  appUserController.uploadMyPicture
);
// ! If PostgreSQL succeeds but the S3 deletion fails, we log the error and still return a 204 status code; the SQL reference has been removed, but we cannot guarantee that the S3 file has been physically deleted.
appUserRoutes.delete('/me/picture', appUserController.deleteMyPicture);
appUserRoutes.patch(
  '/me',
  validateBody(updateAppUserSchema),
  appUserController.updateMe
);
appUserRoutes.delete('/me', appUserController.deleteMe);

// ----- Routes "admin" -----
// TODO(auth): add authorization middleware to restrict access to admin users only.
// ! WARNING: authenticated-only is not enough for these routes.
appUserRoutes.get('/', appUserController.getAll);

appUserRoutes.get(
  '/:id',
  validateParams(appUserIdParamSchema),
  appUserController.getById
);

appUserRoutes.patch(
  '/:id',
  validateParams(appUserIdParamSchema),
  validateBody(updateAppUserSchema),
  appUserController.updateById
);

appUserRoutes.delete(
  '/:id',
  validateParams(appUserIdParamSchema),
  appUserController.deleteById
);

export default appUserRoutes;
