import dotenv from "dotenv";

dotenv.config();

const getRequired = (key) => {
  const value = process.env[key];
  if (!value || value.trim() === "") {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value.trim();
};

const getOptional = (key, fallback = "") => {
  const value = process.env[key];
  return value && value.trim() !== "" ? value.trim() : fallback;
};

const nodeEnv = getOptional("NODE_ENV", "development");
const port = Number(getOptional("PORT", "5000"));

if (Number.isNaN(port) || port <= 0) {
  throw new Error("PORT must be a positive number");
}

const corsOriginRaw = getOptional("CORS_ORIGIN", "http://localhost:5173");
const corsOrigins =
  corsOriginRaw === "*"
    ? "*"
    : corsOriginRaw.split(",").map((origin) => origin.trim()).filter(Boolean);

const env = {
  nodeEnv,
  isDevelopment: nodeEnv === "development",
  isProduction: nodeEnv === "production",
  port,
  mongodbUri: getRequired("MONGODB_URI"),
  corsOrigins,
  jwtSecret: getRequired("JWT_SECRET"),
  jwtExpiresIn: getOptional("JWT_EXPIRES_IN", "7d"),
  /** Full URL: cloudinary://api_key:api_secret@cloud_name */
  cloudinaryUrl: getOptional("CLOUDINARY_URL"),
};

export default env;
