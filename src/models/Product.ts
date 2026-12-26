import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

const productSchema = new Schema(
  {
    category: {
      type: String,
      enum: [
        'cpu',
        'gpu',
        'motherboard',
        'ram',
        'storage',
        'psu',
        'monitor',
        'case',
        'accessory',
      ],
      required: true,
    },

    subCategory: {
      type: String,
    },

    brand: { type: String, required: true },
    model: { type: String, required: true },

    price: { type: Number, required: true },
    stock: { type: Number, default: 0 },

    warrantyMonths: Number,

    images: [String],

    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    reviews: [
      {
        user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
        comment: { type: String, required: true },
        rating: { type: Number, required: true, min: 1, max: 5 },
        createdAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true },
);

export type ProductDoc = InferSchemaType<typeof productSchema>;
export const ProductModel: Model<ProductDoc> =
  (mongoose.models.Product as Model<ProductDoc>) ||
  mongoose.model<ProductDoc>('Product', productSchema);
