# Bazaar Backend API

Real backend API with PostgreSQL database for the Bazaar marketplace application.

## Features

- ✅ **Real PostgreSQL Database** with Prisma ORM
- ✅ **JWT Authentication** with bcrypt password hashing
- ✅ **RESTful API** with Express.js
- ✅ **File Upload Support** (local storage or S3-compatible)
- ✅ **Data Validation** with express-validator
- ✅ **Role-based Access Control** (USER, ADMIN, MODERATOR)
- ✅ **Favorites System**
- ✅ **Advanced Listing Search & Filtering**
- ✅ **TypeScript** for type safety
- ✅ **Database Migrations** with Prisma

## Tech Stack

- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Authentication**: JWT (jsonwebtoken)
- **Password Hashing**: bcryptjs
- **Validation**: express-validator
- **File Upload**: Multer

## Prerequisites

- Node.js (v18 or higher)
- PostgreSQL (v14 or higher)
- npm or yarn

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Setup Database

#### Option A: Using Docker (Recommended)

```bash
# Start PostgreSQL with Docker Compose
docker-compose up -d
```

#### Option B: Local PostgreSQL

1. Install PostgreSQL on your system
2. Create a database named `bazaar_db`
3. Update the `DATABASE_URL` in `.env` file

### 3. Configure Environment Variables

```bash
# Copy example env file
cp .env.example .env

# Edit .env and update the values
```

### 4. Run Database Migrations

```bash
# Generate Prisma Client
npm run prisma:generate

# Run migrations
npm run prisma:migrate

# Seed the database with sample data
npm run prisma:seed
```

### 5. Start the Server

```bash
# Development mode (with auto-reload)
npm run dev

# Production build
npm run build
npm start
```

The server will start on `http://localhost:3000`

## Environment Variables

```env
# Database
DATABASE_URL="postgresql://postgres:password@localhost:5432/bazaar_db?schema=public"

# JWT
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"
JWT_EXPIRES_IN="7d"

# Server
PORT=3000
NODE_ENV="development"

# CORS
ALLOWED_ORIGINS="http://localhost:19006,http://localhost:8081"

# File Upload
UPLOAD_DIR="./uploads"
MAX_FILE_SIZE=5242880
```

## API Endpoints

### Authentication

```
POST   /api/auth/register    - Register new user
POST   /api/auth/login       - Login user
GET    /api/auth/profile     - Get user profile (requires auth)
PUT    /api/auth/profile     - Update user profile (requires auth)
```

### Listings

```
GET    /api/listings         - Get all listings (with filters)
GET    /api/listings/:id     - Get listing by ID
GET    /api/listings/me      - Get user's listings (requires auth)
POST   /api/listings         - Create listing (requires auth)
PUT    /api/listings/:id     - Update listing (requires auth)
DELETE /api/listings/:id     - Delete listing (requires auth)
PUT    /api/listings/:id/status - Update listing status (admin only)
```

### Uploads

```
POST   /api/uploads/presign  - Get presigned upload URL (requires auth)
POST   /api/uploads/upload   - Upload file directly (requires auth)
DELETE /api/uploads/:key     - Delete uploaded file (requires auth)
```

### Favorites

```
GET    /api/favorites        - Get user's favorites (requires auth)
GET    /api/favorites/check/:listingId - Check if listing is favorited
POST   /api/favorites        - Add favorite (requires auth)
DELETE /api/favorites/:listingId - Remove favorite (requires auth)
```

## Database Schema

### User
- id, email, username, password (hashed)
- phone, avatar, role, trustScore, verified
- city, region
- timestamps

### Listing
- id, title, description, price, currency
- category, subcategory, condition, status
- city, postalCode, region, lat, lng
- images, tags, attributes
- userId (foreign key)
- viewCount, featured
- timestamps

### Favorite
- User-Listing relationship table

### Category
- Hierarchical category structure
- icon, color, slug

### Upload
- File metadata for tracking uploads

## Default Test Accounts

After running `npm run prisma:seed`:

**Admin Account:**
- Email: admin@bazaar.com
- Password: admin123
- Role: ADMIN

**Test User:**
- Email: test@example.com
- Password: test123
- Role: USER

## Development

### Prisma Commands

```bash
# Generate Prisma Client
npm run prisma:generate

# Create migration
npm run prisma:migrate

# Push schema changes without migration
npm run prisma:push

# Open Prisma Studio (database GUI)
npm run prisma:studio

# Seed database
npm run prisma:seed
```

### File Structure

```
backend/
├── src/
│   ├── config/
│   │   └── database.ts       # Prisma client setup
│   ├── controllers/
│   │   ├── authController.ts
│   │   ├── listingController.ts
│   │   ├── uploadController.ts
│   │   └── favoriteController.ts
│   ├── middleware/
│   │   └── auth.ts           # JWT authentication
│   ├── routes/
│   │   ├── auth.ts
│   │   ├── listings.ts
│   │   ├── uploads.ts
│   │   └── favorites.ts
│   ├── utils/
│   │   └── jwt.ts            # JWT utilities
│   └── index.ts              # Express app setup
├── prisma/
│   ├── schema.prisma         # Database schema
│   └── seed.ts               # Seed data
├── .env.example
├── package.json
└── tsconfig.json
```

## Production Deployment

### Database

For production, use a managed PostgreSQL service:
- **Supabase** (recommended for Expo apps)
- **Railway**
- **Render**
- **AWS RDS**
- **Google Cloud SQL**

### File Storage

Replace local file storage with cloud storage:
- **AWS S3**
- **Cloudinary**
- **Supabase Storage**

### Environment

1. Set `NODE_ENV=production`
2. Use strong `JWT_SECRET`
3. Configure proper CORS origins
4. Use HTTPS
5. Set up proper logging
6. Configure database connection pooling

## Troubleshooting

### Database Connection Issues

```bash
# Test database connection
npm run prisma:studio
```

### Migration Issues

```bash
# Reset database (WARNING: deletes all data)
npx prisma migrate reset

# Force push schema
npm run prisma:push
```

### Port Already in Use

```bash
# Change PORT in .env file or
PORT=3001 npm run dev
```

## Security Notes

- All passwords are hashed with bcrypt
- JWT tokens expire after 7 days (configurable)
- Input validation on all endpoints
- SQL injection protection via Prisma
- CORS configured for specific origins
- Rate limiting recommended for production

## License

MIT
