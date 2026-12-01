import { z } from "zod";

const bankDetailsSchema = z.object({
  bankName: z.string().trim().min(2, "Bank name is required"),
  accountNumber: z
    .string()
    .trim()
    .min(6, "Account number must be at least 6 digits")
    .regex(/^\d+$/, "Account number must contain digits only"),
  accountName: z.string().trim().min(2, "Account name is required"),
});

export const registerSchema = z
  .object({
    fullName: z.string().trim().min(2, "Full name is required"),
    email: z.string().trim().email("Enter a valid email address"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    phone: z.string().optional(),
    role: z.enum(["seller", "buyer"]).default("buyer"),
    businessName: z.string().optional(),
    hostelPickup: z.string().optional(),
    productCategories: z.array(z.string().trim().min(1)).optional(),
    bankDetails: bankDetailsSchema.optional(),
  })
  .superRefine((data, ctx) => {
    if (data.role !== "seller") {
      return;
    }

    if (!data.businessName?.trim() || data.businessName.trim().length < 2) {
      ctx.addIssue({
        code: "custom",
        path: ["businessName"],
        message: "Business name is required for sellers",
      });
    }

    if (!data.hostelPickup?.trim()) {
      ctx.addIssue({
        code: "custom",
        path: ["hostelPickup"],
        message: "Hostel pickup is required for sellers",
      });
    }

    if (!data.phone?.trim() || data.phone.trim().length < 11) {
      ctx.addIssue({
        code: "custom",
        path: ["phone"],
        message: "A valid phone number is required for sellers",
      });
    }

    if (!data.productCategories?.length) {
      ctx.addIssue({
        code: "custom",
        path: ["productCategories"],
        message: "Select at least one product category",
      });
    }

    if (!data.bankDetails) {
      ctx.addIssue({
        code: "custom",
        path: ["bankDetails"],
        message: "Bank details are required for sellers",
      });
    }
  });

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});
