import mongoose from 'mongoose'

export async function connectDatabase(demo) {
  const name = demo ? 'khata_lite_demo' : 'khata_lite'
  await mongoose.connect('mongodb://127.0.0.1:27017/' + name, {
    serverSelectionTimeoutMS: 5000
  })
  console.log('Connected to MongoDB database ' + name)
}
