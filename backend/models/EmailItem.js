import mongoose from 'mongoose';

const emailItemSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    sender: { type: String, trim: true, required: true },
    subject: { type: String, trim: true, required: true },
    snippet: { type: String, trim: true, required: true },
    category: {
      type: String,
      enum: ['College', 'Assignments', 'Placements', 'Interviews', 'Important', 'General'],
      default: 'College',
    },
    extractedDetails: {
      assignmentName: { type: String, default: '' },
      subjectName: { type: String, default: '' },
      deadline: { type: String, default: '' },
      requiredFile: { type: String, default: '' },
    },
    confirmed: { type: Boolean, default: false },
    receivedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

const EmailItem = mongoose.model('EmailItem', emailItemSchema);
export default EmailItem;
