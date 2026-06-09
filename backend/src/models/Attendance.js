import mongoose from 'mongoose';

const attendanceSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: [true, 'Please provide a student ID'],
    },
    date: {
      type: Date,
      required: [true, 'Please provide an attendance date'],
    },
    status: {
      type: String,
      enum: ['Present', 'Absent'],
      required: [true, 'Please select attendance status'],
    },
  },
  {
    timestamps: true,
  }
);

// Compound index to ensure a student only has one attendance entry per date
attendanceSchema.index({ studentId: 1, date: 1 }, { unique: true });

const Attendance = mongoose.model('Attendance', attendanceSchema);
export default Attendance;
