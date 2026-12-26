import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

const ramSchema = new Schema({
  productId: {
    type: Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
    unique: true,
  },

  capacityGB: Number,
  type: String,
  speedMHz: Number,
  sticks: Number,
});

export type RamDoc = InferSchemaType<typeof ramSchema>;
export const RamModel: Model<RamDoc> =
  (mongoose.models.Ram as Model<RamDoc>) || mongoose.model<RamDoc>('Ram', ramSchema);
