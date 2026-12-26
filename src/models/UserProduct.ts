import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

const userProductSchema = new Schema(
  {
    name: { type: String, required: true },
    description: { type: String, required: true },
    category: { type: String, required: true },
    price: { type: Number, required: true },
    location: { type: String, required: true },
    phone: { type: String, required: true },
    images: [String],

    owner: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true },
);

export type UserProductDoc = InferSchemaType<typeof userProductSchema>;
export const UserProductModel: Model<UserProductDoc> =
  (mongoose.models.UserProduct as Model<UserProductDoc>) ||
  mongoose.model<UserProductDoc>('UserProduct', userProductSchema);
