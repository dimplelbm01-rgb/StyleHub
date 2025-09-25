# StyleHub E-commerce Platform

## Overview

StyleHub is a comprehensive multi-vendor e-commerce platform built with modern web technologies. The platform provides a complete online marketplace where vendors can sell products, customers can browse and purchase items, and administrators can manage the entire ecosystem. The application features a robust admin panel, vendor dashboard, and customer-facing storefront with advanced features like multi-payment gateway support, order tracking, and analytics.

## System Architecture

The application follows a full-stack architecture pattern with clear separation of concerns:

**Frontend Architecture:**
- React SPA (Single Page Application) with TypeScript
- Component-based architecture using shadcn/ui and Radix UI
- Tailwind CSS for responsive styling
- React Query for server state management
- Context API for application state (auth, cart, theme)
- Wouter for client-side routing

**Backend Architecture:**
- Node.js with Express.js RESTful API server
- Session-based authentication using Passport.js
- MVC-inspired structure with route handlers as controllers
- Repository pattern for data access abstraction

**Database Architecture:**
- PostgreSQL as the primary database
- Drizzle ORM for schema management and queries
- Comprehensive relational schema supporting multi-vendor operations

## Key Components

### Frontend Components

1. **Customer Interface:**
   - Product browsing with filtering and search
   - Shopping cart and wishlist functionality
   - Checkout process with multiple payment options
   - User account management and order tracking

2. **Vendor Dashboard:**
   - Product management and inventory control
   - Order processing and fulfillment
   - Analytics and sales reporting
   - Customer relationship management

3. **Admin Panel:**
   - User and vendor management
   - Product approval and quality control
   - Financial management and commission tracking
   - System-wide analytics and reporting

### Backend Components

1. **Authentication System:**
   - Passport.js with local strategy
   - Session management with PostgreSQL store
   - Role-based access control (customer, vendor, admin)
   - Password hashing with bcrypt

2. **API Layer:**
   - RESTful endpoints for all operations
   - Middleware for authentication and authorization
   - Data validation with Zod schemas
   - Error handling and response formatting

3. **Data Layer:**
   - Drizzle ORM for type-safe database operations
   - Repository pattern implementation
   - Database migrations and seeding

## Data Flow

1. **Customer Journey:**
   - Browse products → Add to cart → Checkout → Payment processing → Order fulfillment
   - User registration/login → Profile management → Order history

2. **Vendor Operations:**
   - Product creation → Admin approval → Live listing → Order management → Payout processing

3. **Admin Workflow:**
   - User/vendor management → Product approval → Order oversight → Financial reporting

## External Dependencies

### Payment Processing
- **Stripe:** Primary payment gateway with card processing
- **PayPal:** Alternative payment option
- Configurable payment gateway system supporting multiple providers

### Email Services
- **SendGrid:** Transactional email delivery
- OTP generation for password resets

### UI/UX Libraries
- **Radix UI:** Accessible component primitives
- **shadcn/ui:** Pre-built component library
- **Lucide React:** Icon library
- **Tailwind CSS:** Utility-first CSS framework

### Development Tools
- **Vite:** Build tool and development server
- **TypeScript:** Type safety across the application
- **React Query:** Server state management
- **React Hook Form:** Form handling and validation

## Deployment Strategy

The application is configured for deployment on Replit with the following setup:

1. **Development Environment:**
   - Replit modules: nodejs-20, web, postgresql-16
   - Hot reloading with Vite
   - Automatic dependency installation

2. **Production Build:**
   - Frontend: Vite build process generating static assets
   - Backend: ESBuild bundling for Node.js server
   - Database: PostgreSQL with automated migrations

3. **Environment Configuration:**
   - Database URL from Replit PostgreSQL
   - Session secrets and API keys via environment variables
   - Configurable payment gateway settings

4. **Deployment Process:**
   - Build command: `npm run build`
   - Start command: `npm run start`
   - Port configuration: Internal 5000, External 80

## Recent Changes

- **June 16, 2025 - Currency Localization to Indian Rupee**: Successfully completed comprehensive currency conversion from USD ($) to INR (₹) across the entire e-commerce platform. Updated all user interfaces including admin panel, vendor dashboard, product displays, checkout flows, and analytics components. Modified currency formatting functions in utility files, dashboard charts, and shipping configuration to use Indian Rupee with proper locale formatting (en-IN). This localization enhances the platform's suitability for the Indian market.

- **June 16, 2025 - Comprehensive Product Database Update**: Successfully integrated user's comprehensive product dataset into the 3-level category hierarchy. Created new seed script (`server/seed-comprehensive.ts`) with 22 categories (6 primary + 6 main + 10 detail) and 13 products including men's clothing, footwear, accessories, and women's fashion items. All products properly assigned to correct category levels using primaryCategoryId, categoryId, and detailCategoryId structure.

- **June 16, 2025 - 3-Level Category Hierarchy Implementation**: Successfully restructured database to implement proper 3-level category hierarchy using primaryCategoryId (level 0), categoryId (level 1), and detailCategoryId (level 3). Consolidated three separate seed files into one unified seed file with 20 categories total and 11 products with proper category assignments.

## Changelog

- June 16, 2025. Initial setup

## User Preferences

Preferred communication style: Simple, everyday language.