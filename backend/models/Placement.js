import mongoose from 'mongoose';

const placementSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    company: { type: String, trim: true, required: true },
    role: { type: String, trim: true, required: true },
    packageLpa: { type: String, trim: true, default: '6.5 LPA' },
    location: { type: String, trim: true, default: 'Noida / Hybrid' },
    status: {
      type: String,
      enum: ['Wishlist', 'Applied', 'Online Test', 'Interview', 'Offer', 'Rejected'],
      default: 'Applied',
    },
    deadline: { type: Date, default: () => new Date(Date.now() + 7 * 86400000) },
    notes: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

const Placement = mongoose.model('Placement', placementSchema);
export default Placement;
