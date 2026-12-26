import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

const monitorSchema = new Schema({
  productId: {
    type: Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
    unique: true,
  },

  sizeInch: Number,
  resolution: String,
  refreshRateHz: Number,
  panelType: String,
});

export type MonitorDoc = InferSchemaType<typeof monitorSchema>;
export const MonitorModel: Model<MonitorDoc> =
  (mongoose.models.Monitor as Model<MonitorDoc>) ||
  mongoose.model<MonitorDoc>('Monitor', monitorSchema);
