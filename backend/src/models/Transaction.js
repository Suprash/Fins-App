import mongoose from 'mongoose'
import { randomUUID } from 'node:crypto'

const transactionSchema = new mongoose.Schema({
  _id: { type: String, default: () => randomUUID() },
  type: { type: String, required: true, enum: ['income', 'expense', 'transfer'] },
  paisa: { type: Number, required: true, min: 1, max: 99999999999, validate: Number.isInteger },
  account: { type: String, required: true, maxlength: 60 },
  destination: { type: String, maxlength: 60 },
  category: { type: String, maxlength: 60 },
  merchant: { type: String, maxlength: 100 },
  note: { type: String, maxlength: 300 },
  date: { type: String, required: true }
}, { timestamps: true, versionKey: false })

export default mongoose.model('Transaction', transactionSchema)