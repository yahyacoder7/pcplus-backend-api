import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

const storageSchema = new Schema({
  productId: {
    type: Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
    unique: true,
  },

  type: {
    type: String,
    enum: ['ssd', 'hdd'],
    required: true,
  },

  capacityGB: Number,
  interface: String,
  readSpeedMBs: Number,
  writeSpeedMBs: Number,
});

export type StorageDoc = InferSchemaType<typeof storageSchema>;
export const StorageModel: Model<StorageDoc> =
  (mongoose.models.Storage as Model<StorageDoc>) ||
  mongoose.model<StorageDoc>('Storage', storageSchema);
