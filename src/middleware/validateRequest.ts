import { Request, Response, NextFunction } from "express";
import { validationResult } from "express-validator";
import { StatusCodes } from "http-status-codes";

export const validateRequest = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const errors = validationResult(req);

  if (errors.isEmpty()) {
    next();
    return;
  }

  const firstError = errors.array()[0];

  res.status(StatusCodes.BAD_REQUEST).json({
    success: false,
    message: firstError.msg,
    responseObject: null,
    statusCode: StatusCodes.BAD_REQUEST
  });
};
