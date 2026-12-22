import { Request, Response, ErrorRequestHandler, NextFunction } from 'express';
import multer from 'multer';
import { AppError } from '../errors/AppError';

const errorHandler: ErrorRequestHandler = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
) => {
  // 1 - Check if the error is an instance of MulterError (File upload errors)
  if (err instanceof multer.MulterError) {
    const isTooLarge = err.code === 'LIMIT_FILE_SIZE';
    console.error(`[MulterError ${err.code}] ${err.message}`);
    return res.status(isTooLarge ? 413 : 400).json({
      message: isTooLarge
        ? 'Profile picture exceeds the 5 MB limit.'
        : 'Invalid profile picture upload.',
    });
  }

  // 2 - Check if the error is an instance of AppError (Log error details and send public message)
  if (err instanceof AppError) {
    console.error(`[AppError ${err.statusCode}] ${err.internalMessage}`);
    return res.status(err.statusCode).json({
      message: err.publicMessage,
    });
  }

  // 3 - For any other unhandled errors, log the details and return a generic 500 response
  console.error(`[UnhandledError 500] ${err.message} \nStack: ${err.stack}`);
  return res.status(500).json({
    message: 'An unexpected error occurred.',
  });
};

export default errorHandler;
