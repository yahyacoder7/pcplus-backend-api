import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

const motherboardSchema = new Schema({
  productId: {
    type: Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
    unique: true,
  },

  chipset: String,
  socket: String,
  formFactor: String,
  ramType: String,
  maxRamGB: Number,
  ramSlots: Number,
});

export type MotherboardDoc = InferSchemaType<typeof motherboardSchema>;
export const MotherboardModel: Model<MotherboardDoc> =
  (mongoose.models.Motherboard as Model<MotherboardDoc>) ||
  mongoose.model<MotherboardDoc>('Motherboard', motherboardSchema);
