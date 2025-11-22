import { Router } from 'express';
import { body } from 'express-validator';
import {
  addFavorite,
  removeFavorite,
  getFavorites,
  checkFavorite,
} from '../controllers/favoriteController';
import { authenticate } from '../middleware/auth';

const router = Router();

// Routes
router.get('/', authenticate, getFavorites);
router.get('/check/:listingId', authenticate, checkFavorite);
router.post('/', authenticate, [body('listingId').notEmpty()], addFavorite);
router.delete('/:listingId', authenticate, removeFavorite);

export default router;
