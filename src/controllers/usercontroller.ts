import { connectDB } from "../lib/db";
import User from "@/src/models/user";
import Store from "../models/store";
import { loginSchema, registerSchema } from "../schemas/auth";
import {
  hashPassword,
  SignSessionToken,
  VerifyPassword,
} from "@/src/lib/auth";

export class AuthError extends Error {
  statusCode: number;

  constructor(message: string, statusCode = 400) {
    super(message);
    this.statusCode = statusCode;
    this.name = "AuthError";
  }
}

export async function registerUser(rawBody: unknown) {
  await connectDB();
  const parsed = registerSchema.safeParse(rawBody);
  if (!parsed.success) {
    throw new AuthError(
      parsed.error.issues[0]?.message || "Invalid inputs",
      400
    );
  }

  const {
    fullName,
    email,
    password,
    phone,
    role,
    businessName,
    hostelPickup,
    productCategories,
    bankDetails,
  } = parsed.data;

  const normalizedEmail = email.toLowerCase().trim();

  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    throw new AuthError("An account with this email already exists", 409);
  }

  const hashedPassword = await hashPassword(password);
  const newUser = await User.create({
    fullName,
    email: normalizedEmail,
    password: hashedPassword,
    phone,
    role,
  });

  let store = null;
  if (role === "seller") {
    try {
      store = await Store.create({
        userId: newUser._id,
        businessName,
        hostelPickup,
        productCategories,
        bankDetails,
      });
    } catch {
      await User.findByIdAndDelete(newUser._id);
      throw new AuthError(
        "Failed to create store profile. Please try again.",
        500
      );
    }
  }

  const token = await SignSessionToken({
    userId: newUser._id.toString(),
    role,
  });

  const safeUser = {
    id: newUser._id.toString(),
    fullName: newUser.fullName,
    email: newUser.email,
    phone: newUser.phone,
    role: newUser.role,
  };
  const safeStore = store
    ? {
        id: store._id.toString(),
        businessName: store.businessName,
        hostelPickup: store.hostelPickup,
        productCategories: store.productCategories,
      }
    : null;

  return { token, user: safeUser, store: safeStore };
}

export async function loginUser(rawBody: unknown) {
  await connectDB();
  const parsed = loginSchema.safeParse(rawBody);
  if (!parsed.success) {
    throw new AuthError(
      parsed.error.issues[0]?.message || "Invalid inputs",
      400
    );
  }

  const normalizedEmail = parsed.data.email.toLowerCase().trim();
  const user = await User.findOne({ email: normalizedEmail });
  if (!user || !(await VerifyPassword(parsed.data.password, user.password))) {
    throw new AuthError("Invalid email or password", 401);
  }

  const token = await SignSessionToken({
    userId: user._id.toString(),
    role: user.role,
  });

  const store =
    user.role === "seller"
      ? await Store.findOne({ userId: user._id }).select(
          "businessName hostelPickup productCategories"
        )
      : null;

  return {
    token,
    user: {
      id: user._id.toString(),
      fullName: user.fullName,
      email: user.email,
      phone: user.phone,
      role: user.role,
    },
    store: store
      ? {
          id: store._id.toString(),
          businessName: store.businessName,
          hostelPickup: store.hostelPickup,
          productCategories: store.productCategories,
        }
      : null,
  };
}

export async function getCurrentUser(userId: string) {
  await connectDB();
  const user = await User.findById(userId).select(
    "fullName email phone role"
  );

  if (!user) {
    throw new AuthError("User account was not found", 404);
  }

  const store =
    user.role === "seller"
      ? await Store.findOne({ userId: user._id }).select(
          "businessName hostelPickup productCategories"
        )
      : null;

  return {
    user: {
      id: user._id.toString(),
      fullName: user.fullName,
      email: user.email,
      phone: user.phone,
      role: user.role,
    },
    store: store
      ? {
          id: store._id.toString(),
          businessName: store.businessName,
          hostelPickup: store.hostelPickup,
          productCategories: store.productCategories,
        }
      : null,
  };
}


