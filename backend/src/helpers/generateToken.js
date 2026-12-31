import jwt from "jsonwebtoken";

//use user id to generate token
const generateToken = (id, version = 0) => {
  // token must be returned to the client
  return jwt.sign({ id, version }, process.env.JWT_SECRET, {
    expiresIn: "30d",
  });
};

export default generateToken;
