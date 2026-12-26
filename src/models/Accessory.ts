import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

const accessorySchema = new Schema({
  productId: {
    type: Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
    unique: true,
  },

  type: {
    type: String,
    enum: ['mouse', 'keyboard', 'headset'],
    required: true,
  },

  connection: String,
  rgb: Boolean,
});

export type AccessoryDoc = InferSchemaType<typeof accessorySchema>;
export const AccessoryModel: Model<AccessoryDoc> =
  (mongoose.models.Accessory as Model<AccessoryDoc>) ||
  mongoose.model<AccessoryDoc>('Accessory', accessorySchema);
