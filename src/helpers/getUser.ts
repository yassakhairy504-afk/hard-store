import type { Types } from "mongoose";
import DatabaseService from "../DB/DBservices.js";
import userModel from "../DB/models/user.model.js";
import type { IUser } from "../globalTypes/globalTypes.js";
const getUser = async ({
  filter,
}: {
  filter: {
    email?: string;
    _id?: Types.ObjectId;
    userName?: string;
  };
}): Promise<IUser | null> => {
  const User = new DatabaseService<IUser>(userModel);

  const user = await User.findOne({ filter });

  if (!user) return null;
  return user;
};

export default getUser;
