import cloudinary from "../config/cloudinary.config.js";

export const fileDelete = async (public_id: string) => {
  await cloudinary.uploader.destroy(public_id);
};
