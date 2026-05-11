import { Router } from 'express';
import { upload } from '../middleware/upload';
import { uploadReceipt, getReceipts, getReceipt, updateReceipt, deleteReceipt } from '../controllers/receipts';

const router = Router();

router.post('/', upload.single('image'), uploadReceipt);
router.get('/', getReceipts);
router.get('/:id', getReceipt);
router.patch('/:id', updateReceipt);
router.delete('/:id', deleteReceipt);

export default router;
