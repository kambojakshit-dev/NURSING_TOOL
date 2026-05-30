import type { NextFunction, Response } from "express";
import { ServiceResponse } from "./ServiceResponse";

export const handleServiceResponse = (
  serviceResponse: ServiceResponse<any>,
  response: Response,
  next?: NextFunction
): void => {
  // store payload for optional encryption
  response.locals.payload = serviceResponse;

  // if next exists → DO NOT send response yet
  if (next) {
    next();
    return;
  }

  // normal behavior (unchanged)
  response
    .status(serviceResponse.statusCode)
    .send(serviceResponse);
};
