import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

const psuSchema = new Schema({
  productId: {
    type: Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
    unique: true,
  },

  wattage: Number,
  efficiency: String,
  modular: Boolean,
});

export type PsuDoc = InferSchemaType<typeof psuSchema>;
export const PsuModel: Model<PsuDoc> =
  (mongoose.models.Psu as Model<PsuDoc>) || mongoose.model<PsuDoc>('Psu', psuSchema);
