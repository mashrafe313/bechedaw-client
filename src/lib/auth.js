import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { MongoClient } from "mongodb";

// BetterAuth with MongoDB adapter. Role fields live on the user document so
// the Express API can enforce RBAC from the same collection.
let authInstance = null;

function mongoUri() {
  if (process.env.MONGODB_URI) return process.env.MONGODB_URI;
  if (process.env.MONGODB_URI_B64) {
    return Buffer.from(process.env.MONGODB_URI_B64, "base64").toString("utf8");
  }
  return null;
}

export function getAuth() {
  if (authInstance) return authInstance;
  const uri = mongoUri();
  if (!uri) return null;
  const client = new MongoClient(uri);
  const db = client.db(process.env.DB_NAME || "bechedaw");
  authInstance = betterAuth({
    baseURL: process.env.BETTER_AUTH_URL,
    secret: process.env.BETTER_AUTH_SECRET,
    database: mongodbAdapter(db, { client }),
    emailAndPassword: { enabled: true, autoSignIn: false, requireEmailVerification: false },
    socialProviders:
      process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
        ? { google: { clientId: process.env.GOOGLE_CLIENT_ID, clientSecret: process.env.GOOGLE_CLIENT_SECRET } }
        : {},
    user: {
      additionalFields: {
        role: { type: "string", required: false, defaultValue: "user", input: true },
        sellerStatus: { type: "string", required: false, input: true },
        phone: { type: "string", required: false, input: true },
        address: { type: "string", required: false, input: true },
        businessName: { type: "string", required: false, input: true },
        businessDescription: { type: "string", required: false, input: true },
        isBanned: { type: "boolean", required: false, defaultValue: false, input: false },
      },
    },
    trustedOrigins: process.env.BETTER_AUTH_URL ? [process.env.BETTER_AUTH_URL] : [],
  });
  return authInstance;
}
