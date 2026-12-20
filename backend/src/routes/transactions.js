import { Router } from 'express'
import { validateTransaction } from '../middleware/validateTransaction.js'
import {
  listTransactions, createTransaction, updateTransaction, deleteTransaction
} from '../controllers/transactions.js'

const router = Router()

router.get('/', listTransactions)
router.post('/', validateTransaction, createTransaction)
router.put('/:id', validateTransaction, updateTransaction)
router.delete('/:id', deleteTransaction)

export default router