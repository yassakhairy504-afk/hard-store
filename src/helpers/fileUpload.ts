import cloudinary from "../config/cloudinary.config.js";

export const fileUpload = async (file: any, { folder }: { folder: string }) => {
  const { secure_url, public_id }: { secure_url: string; public_id: string } =
    await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder,
        },
        (error, result: any) => {
          if (error) return reject(error);
          resolve(result);
        }
      );
      uploadStream.end(file.buffer);
    });

  return { secure_url, public_id };
};
