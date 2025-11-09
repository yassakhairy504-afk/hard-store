import { model, Schema } from "mongoose";
import {
  addressTypes,
  OtpType,
  providers,
  UserRoles,
  type IUser,
} from "../../globalTypes/globalTypes.js";
import { hash } from "../../utils/hashing/hash.js";

export const public_idForProfilePic = "default_profilePic_qwvz6n";
export const secure_urlForProfilePic =
  "https://res.cloudinary.com/dfomwahqk/image/upload/v1756174415/default_profilePic_qwvz6n.jpg";

const userSchema = new Schema<IUser>(
  {
    fullName: {
      type: String,
      trim: true,
      minLength: [2, "Full name must be at least 2 characters long"],
      maxLength: [30, "Full name must be at most 100 characters long"],
      required: true,
    },
    email: {
      type: String,
      trim: true,
      required: true,
      unique: true,
      lowercase: true,
      match: /^[\w-\.]+@([\w-]+\.)+[\w-]{2,5}$/,
    },
    userName: {
      type: String,
      trim: true,
    },
    password: {
      type: String,
      trim: true,
    },
    profilePic: {
      public_id: {
        type: String,
        default: public_idForProfilePic,
      },
      secure_url: {
        type: String,
        default: secure_urlForProfilePic,
      },
    },
    provider: {
      type: String,
      enum: Object.values(providers),
      default: providers.system,
    },
    role: {
      type: String,
      enum: Object.values(UserRoles),
      default: UserRoles.USER,
    },
    addresses: [
      {
        id: Number,
        firstName: String,
        lastName: String,
        theBuilding: String,
        apartmentNumber: String,
        floor: String,
        fullAddress: String,
        distinctiveMark: String,
        mobileNumber: String,
        governorate: String,
        city: String,
        isDefault: {
          type: Boolean,
          default: false,
        },
        addressTypes: {
          type: String,
          enum: Object.values(addressTypes),
        },
      },
    ],
    isConfirmed: {
      type: Boolean,
      default: false,
    },
    addedAdminBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
    addedAdminAt: Date,
    changeCredentialTime: Date,
    OTP: {
      code: String,
      type: {
        type: String,
        enum: Object.values(OtpType), // types of otps
      },
      expiresIn: {
        type: Date,
      },
      countOfSentCode: {
        type: Number,
        default: 0,
      },
      waitingTime: {
        type: Date,
        default: null,
      },
      lastSentCount: {
        type: Number,
        default: 0,
      },
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
    isBlocked: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    virtuals: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

userSchema.pre("save", function (next) {
  // hashing
  if (this.isModified("password")) {
    this.password = hash({ plainText: this.password });
  }
  next();
});

const UserModel = model<IUser>("User", userSchema);

export default UserModel;
