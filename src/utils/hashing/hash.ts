import bcrypt from "bcrypt";
import crypto from "crypto";
export const hash = ({
  plainText,
  salt = Number(process.env.SALT),
}: {
  plainText: string;
  salt?: number;
}) => bcrypt.hashSync(plainText, salt);

export const compare = (plainText: string, hash: string) =>
  bcrypt.compareSync(plainText, hash);

export const hashSHA = (value: string, pepper: string) => {
  return crypto
    .createHash("sha256")
    .update(value + pepper)
    .digest("hex");
};
