import { Response } from 'express';
import prisma from '../config/database';
import { AuthRequest } from '../middleware/auth';

export const addFavorite = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const { listingId } = req.body;

    // Check if listing exists
    const listing = await prisma.listing.findUnique({
      where: { id: listingId },
    });

    if (!listing) {
      res.status(404).json({ error: 'Listing not found' });
      return;
    }

    // Check if already favorited
    const existingFavorite = await prisma.favorite.findUnique({
      where: {
        userId_listingId: {
          userId: req.user.id,
          listingId,
        },
      },
    });

    if (existingFavorite) {
      res.status(400).json({ error: 'Listing already favorited' });
      return;
    }

    const favorite = await prisma.favorite.create({
      data: {
        userId: req.user.id,
        listingId,
      },
      include: {
        listing: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
                avatar: true,
                trustScore: true,
                verified: true,
              },
            },
          },
        },
      },
    });

    res.status(201).json(favorite);
  } catch (error) {
    console.error('Add favorite error:', error);
    res.status(500).json({ error: 'Server error adding favorite' });
  }
};

export const removeFavorite = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const { listingId } = req.params;

    const favorite = await prisma.favorite.findUnique({
      where: {
        userId_listingId: {
          userId: req.user.id,
          listingId,
        },
      },
    });

    if (!favorite) {
      res.status(404).json({ error: 'Favorite not found' });
      return;
    }

    await prisma.favorite.delete({
      where: {
        userId_listingId: {
          userId: req.user.id,
          listingId,
        },
      },
    });

    res.json({ message: 'Favorite removed successfully' });
  } catch (error) {
    console.error('Remove favorite error:', error);
    res.status(500).json({ error: 'Server error removing favorite' });
  }
};

export const getFavorites = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const favorites = await prisma.favorite.findMany({
      where: { userId: req.user.id },
      include: {
        listing: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
                avatar: true,
                trustScore: true,
                verified: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(favorites.map(f => f.listing));
  } catch (error) {
    console.error('Get favorites error:', error);
    res.status(500).json({ error: 'Server error fetching favorites' });
  }
};

export const checkFavorite = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const { listingId } = req.params;

    const favorite = await prisma.favorite.findUnique({
      where: {
        userId_listingId: {
          userId: req.user.id,
          listingId,
        },
      },
    });

    res.json({ isFavorite: !!favorite });
  } catch (error) {
    console.error('Check favorite error:', error);
    res.status(500).json({ error: 'Server error checking favorite' });
  }
};
