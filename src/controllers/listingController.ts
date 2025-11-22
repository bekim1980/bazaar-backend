import { Response } from 'express';
import { validationResult } from 'express-validator';
import prisma from '../config/database';
import { AuthRequest } from '../middleware/auth';

export const createListing = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ errors: errors.array() });
      return;
    }

    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const {
      title,
      description,
      price,
      currency = 'NOK',
      category,
      subcategory,
      condition,
      location,
      images = [],
      tags = [],
      attributes,
    } = req.body;

    const listing = await prisma.listing.create({
      data: {
        title,
        description,
        price: parseFloat(price),
        currency,
        category,
        subcategory,
        condition,
        city: location.city,
        postalCode: location.postal_code,
        region: location.region,
        lat: location.lat,
        lng: location.lng,
        images,
        tags,
        attributes,
        userId: req.user.id,
      },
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
    });

    res.status(201).json(listing);
  } catch (error) {
    console.error('Create listing error:', error);
    res.status(500).json({ error: 'Server error creating listing' });
  }
};

export const getListings = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const {
      page = 1,
      limit = 20,
      category,
      search,
      sortBy = 'newest',
      minPrice,
      maxPrice,
      location,
      condition,
    } = req.query;

    const skip = (Number(page) - 1) * Number(limit);
    const take = Number(limit);

    // Build where clause
    const where: any = {
      status: 'ACTIVE',
    };

    if (category) {
      where.category = category;
    }

    if (search) {
      where.OR = [
        { title: { contains: String(search), mode: 'insensitive' } },
        { description: { contains: String(search), mode: 'insensitive' } },
      ];
    }

    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price.gte = parseFloat(String(minPrice));
      if (maxPrice) where.price.lte = parseFloat(String(maxPrice));
    }

    if (location) {
      where.city = { contains: String(location), mode: 'insensitive' };
    }

    if (condition) {
      where.condition = condition;
    }

    // Build orderBy clause
    let orderBy: any = { createdAt: 'desc' };
    if (sortBy === 'price-low') {
      orderBy = { price: 'asc' };
    } else if (sortBy === 'price-high') {
      orderBy = { price: 'desc' };
    }

    // Get listings and total count
    const [listings, total] = await Promise.all([
      prisma.listing.findMany({
        where,
        skip,
        take,
        orderBy,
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
      }),
      prisma.listing.count({ where }),
    ]);

    res.json({
      listings,
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / take),
    });
  } catch (error) {
    console.error('Get listings error:', error);
    res.status(500).json({ error: 'Server error fetching listings' });
  }
};

export const getListingById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const listing = await prisma.listing.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            avatar: true,
            trustScore: true,
            verified: true,
            city: true,
            region: true,
          },
        },
      },
    });

    if (!listing) {
      res.status(404).json({ error: 'Listing not found' });
      return;
    }

    // Increment view count
    await prisma.listing.update({
      where: { id },
      data: { viewCount: { increment: 1 } },
    });

    res.json(listing);
  } catch (error) {
    console.error('Get listing error:', error);
    res.status(500).json({ error: 'Server error fetching listing' });
  }
};

export const getUserListings = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const listings = await prisma.listing.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' },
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
    });

    res.json(listings);
  } catch (error) {
    console.error('Get user listings error:', error);
    res.status(500).json({ error: 'Server error fetching user listings' });
  }
};

export const updateListing = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const { id } = req.params;

    // Verify ownership
    const existingListing = await prisma.listing.findUnique({
      where: { id },
    });

    if (!existingListing) {
      res.status(404).json({ error: 'Listing not found' });
      return;
    }

    if (existingListing.userId !== req.user.id && req.user.role !== 'ADMIN') {
      res.status(403).json({ error: 'Not authorized to update this listing' });
      return;
    }

    const {
      title,
      description,
      price,
      currency,
      category,
      subcategory,
      condition,
      images,
      tags,
      attributes,
    } = req.body;

    const updatedListing = await prisma.listing.update({
      where: { id },
      data: {
        ...(title && { title }),
        ...(description && { description }),
        ...(price !== undefined && { price: parseFloat(price) }),
        ...(currency && { currency }),
        ...(category && { category }),
        ...(subcategory !== undefined && { subcategory }),
        ...(condition !== undefined && { condition }),
        ...(images && { images }),
        ...(tags && { tags }),
        ...(attributes !== undefined && { attributes }),
      },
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
    });

    res.json(updatedListing);
  } catch (error) {
    console.error('Update listing error:', error);
    res.status(500).json({ error: 'Server error updating listing' });
  }
};

export const deleteListing = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const { id } = req.params;

    // Verify ownership
    const existingListing = await prisma.listing.findUnique({
      where: { id },
    });

    if (!existingListing) {
      res.status(404).json({ error: 'Listing not found' });
      return;
    }

    if (existingListing.userId !== req.user.id && req.user.role !== 'ADMIN') {
      res.status(403).json({ error: 'Not authorized to delete this listing' });
      return;
    }

    await prisma.listing.delete({
      where: { id },
    });

    res.json({ message: 'Listing deleted successfully' });
  } catch (error) {
    console.error('Delete listing error:', error);
    res.status(500).json({ error: 'Server error deleting listing' });
  }
};

export const updateListingStatus = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const { id } = req.params;
    const { status } = req.body;

    // Verify listing exists and user has permission
    const existingListing = await prisma.listing.findUnique({
      where: { id },
    });

    if (!existingListing) {
      res.status(404).json({ error: 'Listing not found' });
      return;
    }

    // Only owner or admin can update status
    if (existingListing.userId !== req.user.id && req.user.role !== 'ADMIN') {
      res.status(403).json({ error: 'Not authorized' });
      return;
    }

    const updatedListing = await prisma.listing.update({
      where: { id },
      data: { status },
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
    });

    res.json(updatedListing);
  } catch (error) {
    console.error('Update listing status error:', error);
    res.status(500).json({ error: 'Server error updating listing status' });
  }
};
