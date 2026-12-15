import mongoose from 'mongoose';

const slotSchema = new mongoose.Schema(
  {
    day: {
      type: String,
      enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      required: true,
    },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    room: { type: String, default: 'A-201' },
    type: { type: String, enum: ['Lecture', 'Lab', 'Elective', 'Project'], default: 'Lecture' },
  },
  { _id: true }
);

const syllabusTopicSchema = new mongoose.Schema(
  {
    unit: { type: String, required: true },
    title: { type: String, required: true },
    completed: { type: Boolean, default: false },
  },
  { _id: true }
);

const attendanceRecordSchema = new mongoose.Schema(
  {
    date: { type: Date, default: Date.now },
    status: { type: String, enum: ['present', 'absent'], required: true },
  },
  { _id: true }
);

const subjectSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    code: { type: String, trim: true, maxlength: 20, default: 'CA205L' },
    shortName: { type: String, trim: true, maxlength: 20, default: '' },
    name: { type: String, required: [true, 'Subject name is required'], trim: true, maxlength: 120 },
    instructor: { type: String, trim: true, maxlength: 120, default: 'Faculty' },
    credits: { type: Number, default: 4, min: 1, max: 10 },
    day: {
      type: String,
      enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      default: 'Monday',
    },
    time: { type: String, trim: true, default: '09:10 - 10:00' },
    room: { type: String, trim: true, default: 'A-201' },
    attendedClasses: { type: Number, default: 0, min: 0 },
    totalClasses: { type: Number, default: 0, min: 0 },
    slots: [slotSchema],
    syllabus: [syllabusTopicSchema],
    attendanceHistory: [attendanceRecordSchema],
  },
  { timestamps: true }
);

const Subject = mongoose.model('Subject', subjectSchema);
export default Subject;
