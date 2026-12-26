import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

const caseSchema = new Schema({
  productId: {
    type: Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
    unique: true,
  },

  formFactorSupport: [String],
  fansIncluded: Number,
  rgb: Boolean,
});

export type CaseDoc = InferSchemaType<typeof caseSchema>;
export const CaseModel: Model<CaseDoc> =
  (mongoose.models.Case as Model<CaseDoc>) || mongoose.model<CaseDoc>('Case', caseSchema);
