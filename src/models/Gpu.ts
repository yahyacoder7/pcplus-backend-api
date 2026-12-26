import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

const gpuSchema = new Schema({
  productId: {
    type: Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
    unique: true,
  },

  chipset: String,
  memoryGB: Number,
  memoryType: String,
  coreClockMHz: Number,
  boostClockMHz: Number,
  powerConsumptionW: Number,
});

export type GpuDoc = InferSchemaType<typeof gpuSchema>;
export const GpuModel: Model<GpuDoc> =
  (mongoose.models.Gpu as Model<GpuDoc>) || mongoose.model<GpuDoc>('Gpu', gpuSchema);
