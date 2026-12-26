import { Router } from 'express';
import { createEnquiryController } from '../controllers/enquiryController.js';

const router = Router();

router.post('/', createEnquiryController);

export default router;
