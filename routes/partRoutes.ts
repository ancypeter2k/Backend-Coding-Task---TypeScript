import express from 'express';
const router = express.Router();
import partController from '../controllers/partController.ts';
import authMiddleware from '../middlewares/authMiddleware.ts';
import roleMiddleware from '../middlewares/roleMiddleware.ts';

router.use(authMiddleware);

router.post('/', roleMiddleware(['CREATOR']), partController.createPart);
router.post('/:partId', roleMiddleware(['CREATOR']), partController.addToInventory);
router.get('/', roleMiddleware(['CREATOR', 'VIEWER']), partController.getAllParts);
router.put('/:partId', roleMiddleware(['CREATOR']), partController.updatePart);

export default router;
