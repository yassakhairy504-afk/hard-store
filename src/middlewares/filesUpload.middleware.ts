import type { NextFunction, RequestHandler } from "express";
import multer, { memoryStorage } from "multer";
import { ApiError } from "./error.handler.middleware.js";
import { fileTypeFromBuffer } from "file-type";
import sharp from "sharp";
import type { IUploadFilesRequest } from "../globalTypes/globalTypes.js";

export const upload = multer({
  storage: memoryStorage(),
});

export const allowedfiles = {
  image: ["image/jpeg", "image/png", "image/jpg"],
};

export const filesFilter = (filesTypes: string[]): RequestHandler =>
  async function (
    req: IUploadFilesRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    if (!req.files && !req.file) return next();
    const files = Array.isArray(req.files) ? req.files : [req.file];

    for (const file of files) {
      const buffer = file!.buffer;

      if (!buffer) return next(new ApiError("File not found", 404));

      const fileType = await fileTypeFromBuffer(buffer);

      if (!fileType || !filesTypes.includes(fileType.mime))
        return next(new ApiError("File type not allowed", 400));

      try {
        await sharp(buffer).metadata();
      } catch (error) {
        return next(new ApiError("Error processing file", 500));
      }
    }

    return next();
  } as unknown as RequestHandler;

// Middleware to filter files for specific fields
export const filesFilterForFields = (
  filesTypes: string[],
  required: boolean
): RequestHandler => {
  return async function (req, res, next) {
    if (!req.files) {
      if (required) {
        return next(new ApiError("Files not found", 404));
      }
      return next();
    }

    // Check if req.files is an object and not an array
    if (typeof req.files === "object" && !Array.isArray(req.files)) {
      // Iterate over each field in req.files
      for (const fieldName in req.files) {
        // Check if the field is an array
        const filesArray = req.files[fieldName] as Express.Multer.File[];
        for (const file of filesArray) {
          if (!file) return next(new ApiError("Files not found", 404));

          const buffer = file.buffer;

          if (!buffer) return next(new ApiError("File not found", 404));

          const fileType = await fileTypeFromBuffer(buffer);

          // Check if the file type is allowed
          if (!fileType || !filesTypes.includes(fileType.mime))
            return next(new ApiError("File type not allowed", 400));

          try {
            // Validate image dimensions
            await sharp(buffer).metadata();
          } catch (error) {
            return next(new ApiError("Error processing file", 500));
          }
        }
      }
    }
    return next();
  };
};
