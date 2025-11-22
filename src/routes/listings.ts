import { Router } from 'express';
import { body } from 'express-validator';
import {
  createListing,
  getListings,
  getListingById,
  getUserListings,
  updateListing,
  deleteListing,
  updateListingStatus,
} from '../controllers/listingController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

// Validation rules
const createListingValidation = [
  body('title').trim().notEmpty().isLength({ min: 3, max: 200 }),
  body('description').trim().notEmpty().isLength({ min: 10, max: 5000 }),
  body('price').isFloat({ min: 0 }),
  body('category').trim().notEmpty(),
  body('location.city').trim().notEmpty(),
];

// Routes
router.get('/', getListings);
router.get('/me', authenticate, getUserListings);
router.get('/:id', getListingById);
router.post('/', authenticate, createListingValidation, createListing);
router.put('/:id', authenticate, updateListing);
router.delete('/:id', authenticate, deleteListing);
router.put('/:id/status', authenticate, authorize('ADMIN', 'MODERATOR'), updateListingStatus);

export default router;
