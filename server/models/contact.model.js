import mongoose from 'mongoose';

// Field names/types follow Assignment 2. Additional required rules are not imposed.
const ContactSchema = new mongoose.Schema({
  firstname: String,
  lastname: String,
  email: String,
  // Assignment 3: the React Contact form also sends these two fields.
  contactNumber: String,
  message: String,
  created: { type: Date, default: Date.now }
});

export default mongoose.model('Contact', ContactSchema, 'contacts');
