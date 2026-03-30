# Oliva API

A Node.js Express API backend for the Oliva application with TypeScript, PostgreSQL, and RabbitMQ integration.

## Requirements

### System Requirements
- **Node.js**: v22.14.0 (specified in .nvmrc)
- **npm**: Latest version
- **PostgreSQL**
- **RabbitMQ**

### Technologies Used
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: PostgreSQL with Sequelize ORM
- **Message Queue**: RabbitMQ with amqplib
- **Authentication**: JWT with Passport.js
- **File Upload**: Multer with AWS S3 support
- **Email**: Nodemailer
- **API Documentation**: Swagger
- **Testing**: Jest
- **Build Tool**: SWC (fast TypeScript compiler)
- **Process Manager**: PM2

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd oliva-api
   ```

2. **Use the correct Node.js version**
   ```bash
   nvm use
   # or install if not available
   nvm install 22.14.0
   ```

3. **Install dependencies**
   ```bash
   npm install
   ```

4. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env file with your configuration
   ```

5. **Set up the database**
   ```bash
   # Run migrations
   npm run migrate

   # Seed the database (optional)
   npm run seed
   ```

## Environment Configuration

Copy `.env.example` to `.env` and configure the following variables:

### Application
- `NODE_ENV`: Environment (development/production)
- `PORT`: Server port (default: 8000)
- `API_URL`: API base URL
- `FRONTEND_URL`: Frontend application URL
- `JWT_SECRET`: Secret key for JWT tokens

### Database
- `DATABASE_URL`: PostgreSQL connection string

### Email
- `MAIL_USERNAME`: Email service username
- `MAIL_PASSWORD`: Email service password
- `MAIL_HOST`: SMTP host
- `MAIL_PORT`: SMTP port
- `MAIL_FROM`: From email address

### Queue Management
- `RABBIT_MQ_URL`: RabbitMQ connection string
- `QUEUE_PREFIX`: Queue name prefix

### AWS S3 (for file uploads)
- `AWS_REGION`: AWS region
- `AWS_ACCESS_KEY_ID`: AWS access key
- `AWS_SECRET_ACCESS_KEY`: AWS secret key
- `AWS_S3_BUCKET`: S3 bucket name
- `AWS_S3_CDN_URL`: CDN URL for S3 assets

## Available Scripts

### Development
```bash
npm run dev          # Start development server with nodemon
```

### Building
```bash
npm run build        # Build with SWC (recommended)
npm run build:tsc    # Build with TypeScript compiler
npm run build:swc    # Build with SWC and copy assets
```

### Production
```bash
npm start           # Start production server
```

### Database
```bash
npm run migrate     # Run database migrations
npm run migrate:undo # Undo last migration
npm run seed        # Run database seeders
```

### Testing
```bash
npm test            # Run tests
npm run test:watch  # Run tests in watch mode
npm run test:coverage # Run tests with coverage
npm run test:ci     # Run tests for CI/CD
```

### Logging
```bash
npm run logs:setup   # Set up daily log rotation
npm run logs:rotate  # Rotate logs manually
npm run logs:list    # List available logs
npm run logs:cleanup # Clean up old logs
npm run logs:daily   # Run daily log rotation
```

## Project Structure

```
src/
├── config/         # Configuration files
├── controllers/    # Route controllers
├── middleware/     # Express middleware
├── models/         # Sequelize models
├── routes/         # API routes
├── services/       # Business logic
├── utils/          # Utility functions
├── seeders/        # Database seeders
└── server.ts       # Application entry point
```

## API Documentation

API documentation is available via Swagger UI when running the server. Visit:
```
http://localhost:8000/api-docs
```

## Development

1. **Start the development server**
   ```bash
   npm run dev
   ```

2. **Run tests**
   ```bash
   npm test
   ```

3. **Check code quality**
   ```bash
   npm run build  # Ensure TypeScript compilation passes
   ```

## Production Deployment

1. **Build the application**
   ```bash
   npm run build
   ```

2. **Start with PM2** (if using ecosystem.config.js)
   ```bash
   pm2 start ecosystem.config.js
   ```

3. **Or start directly**
   ```bash
   npm start
   ```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests to ensure everything works
5. Submit a pull request