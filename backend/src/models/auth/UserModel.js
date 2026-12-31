import mongoose from "mongoose";
import bcrypt from "bcrypt";


const UserSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Please provide your name"],
    },

    email: {
      type: String,
      required: [true, "Please an email"],
      unique: true,
      trim: true,
      match: [/^([\w.+'%-]+@([\w-]+\.)+[\w-]{2,})?$/, "Please add a valid email"],
    },
    password: {
      type: String,
      required: [true, "Please add password!"],
    },

    photo: {
      type: String,
      default: "/logo.png",
    },

    bio: {
      type: String,
      default: "I am a new user.",
    },

    role: {
      type: String,
      enum: ["user", "admin", "creator"],
      default: "user",
    },

    // raised on every password change, which signs out older sessions
    tokenVersion: {
      type: Number,
      default: 0,
    },

    // true for invited people until they replace the emailed password
    mustChangePassword: {
      type: Boolean,
      default: false,
    },

    // true for new sign-ups until they open the emailed link
    mustVerify: {
      type: Boolean,
      default: false,
    },

    isVerified: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true, minimize: true }
);

// hash the password before saving
UserSchema.pre("save", async function () {
  // check if the password is not modified
  if (!this.isModified("password")) {
    return;
  }

  // hash the password  ==> bcrypt
  // generate salt
  const salt = await bcrypt.genSalt(10);
  // hash the password with the salt
  const hashedPassword = await bcrypt.hash(this.password, salt);
  // set the password to the hashed password
  this.password = hashedPassword;
});

const User = mongoose.model("User", UserSchema);

export default User;
