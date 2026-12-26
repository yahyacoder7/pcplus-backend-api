import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

const cpuSchema = new Schema({
  productId: {
    type: Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
    unique: true,
  },

  cores: Number,
  threads: Number,
  socket: String,
  baseClockGHz: Number,
  boostClockGHz: Number,
  tdpWatt: Number,
  integratedGraphics: Boolean,
});

export type CpuDoc = InferSchemaType<typeof cpuSchema>;
export const CpuModel: Model<CpuDoc> =
  (mongoose.models.Cpu as Model<CpuDoc>) || mongoose.model<CpuDoc>('Cpu', cpuSchema);
