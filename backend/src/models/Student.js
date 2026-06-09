import mongoose from 'mongoose';

const studentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please enter student name'],
      trim: true,
    },
    rollNumber: {
      type: String,
      required: [true, 'Please enter roll number'],
      unique: true,
      trim: true,
    },
    studentId: {
      type: String,
      required: [true, 'Please enter student ID'],
      unique: true,
      trim: true,
    },
    class: {
      type: String,
      required: [true, 'Please enter class'],
      trim: true,
    },
    section: {
      type: String,
      required: [true, 'Please enter section'],
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

const Student = mongoose.model('Student', studentSchema);
export default Student;
