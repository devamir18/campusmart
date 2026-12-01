import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IStore extends Document {
  userId: mongoose.Types.ObjectId;
  businessName: string;
  hostelPickup: string;
  productCategories: string[];
  bankDetails: {
    bankName: string;
    accountNumber: string;
    accountName: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const StoreSchema = new Schema<IStore>(
  {
    userId: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
        unique: true,
    },
    businessName: {
        type: String,
        required: [true, "Business name is required"],
        trim: true,
    },
    hostelPickup: {
        type: String,
        required: [true, "Hostel pickup location is required"],
        trim: true,
    },
    productCategories: {
        type: [String],
        required: [true, "At least one product category is required"],
    },
    bankDetails: {
        bankName: { type: String, required: true, trim: true },
        accountNumber: { type: String, required: true, trim: true },
        accountName: { type: String, required: true, trim: true },
    },
  },
  { timestamps: true }
);

const Store: Model<IStore> =
  mongoose.models.Store ?? mongoose.model<IStore>("Store", StoreSchema);

export default Store;