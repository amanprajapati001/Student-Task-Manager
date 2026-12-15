import mongoose from 'mongoose';

const assignmentSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    subjectCode: { type: String, trim: true, default: 'CA206B' },
    subjectName: { type: String, trim: true, required: true },
    title: { type: String, trim: true, required: true },
    instructions: { type: String, trim: true, default: '' },
    requiredFormat: { type: String, trim: true, default: 'PDF' },
    deadline: { type: Date, required: true },
    status: { type: String, enum: ['Pending', 'Submitted'], default: 'Pending' },
    source: { type: String, enum: ['Manual', 'Moodle', 'CSV', 'Gmail'], default: 'Manual' },
    submittedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

const Assignment = mongoose.model('Assignment', assignmentSchema);
export default Assignment;
