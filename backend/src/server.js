import express from 'express'
import { connectDatabase } from './config/database.js'
import { logRequest } from './middleware/logger.js'
import { errorHandler } from './middleware/errorHandler.js'
import transactionRoutes from './routes/transactions.js'

import { addSamples } from './samples.js'

const demo = process.argv.includes('--demo')
const port = demo ? 4002 : 4001
const app = express()
app.use(logRequest)
app.use((req, res, next) => {
  const origin = req.get('origin')
  if (!['127.0.0.1', 'localhost'].includes(req.hostname) ||
      (origin && origin !== 'http://' + req.get('host'))) {
    return res.status(403).json({ error: 'Use Khata Lite on localhost.' })
  }
  next()
})
app.use(express.json({ limit: '8kb' }))
app.use('/api/transactions', transactionRoutes)
app.use(errorHandler)

try {
  await connectDatabase(demo)
  if (demo) await addSamples()
  app.listen(port, '127.0.0.1', () => console.log('API at http://127.0.0.1:' + port))
} catch (error) {
  console.error('Check local MongoDB on port 27017.', error.message)
  process.exit(1)
}
