import mongoose from 'mongoose';

export const SEVERITIES = ['low', 'medium', 'high'];
// Each status has only one allowed next step
export const NEXT = { open: 'acknowledged', acknowledged: 'resolved' };

const schema = new mongoose.Schema({
  title: { type: String, required: [true, 'Title is required'], trim: true, maxlength: 100 },
  description: { type: String, trim: true, maxlength: 1000, default: '' },
  severity: { type: String, enum: SEVERITIES, default: 'low' },
  status: { type: String, enum: ['open', 'acknowledged', 'resolved'], default: 'open' },
  timeline: [{ text: String, at: { type: Date, default: Date.now } }],
}, { timestamps: true });

export default mongoose.model('Incident', schema);
