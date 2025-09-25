# Architecture

## Overview

StyleHub is a modern e-commerce platform built as a full-stack web application. It follows a client-server architecture with a React frontend and Node.js backend. The application is designed to provide a complete shopping experience with features such as product browsing, user authentication, cart management, wishlist, checkout, and payment processing. The admin panel offers comprehensive store management capabilities including product, order, customer, and vendor management, analytics, and payment gateway configuration.

## System Architecture

The system follows a modern web application architecture with the following key components:

1. **Frontend**: A React-based single-page application (SPA) built with TypeScript, utilizing Tailwind CSS for styling and various UI components from Radix UI and shadcn/ui.

2. **Backend**: A Node.js server using Express.js, providing RESTful API endpoints for the frontend.

3. **Database**: PostgreSQL database with Drizzle ORM for schema management and data access.

4. **Authentication**: Session-based authentication with Passport.js.

5. **Payment Processing**: Integration with multiple payment providers including Stripe and PayPal.

6. **State Management**: React Query for server state management and data fetching.

## Key Components

### Frontend

1. **Client Application**: Located in `/client/src/`, the frontend is a React application with TypeScript.

2. **Page Structure**:
   - Public pages: Home, Products, Product Details, Cart, Checkout
   - User account pages: Account, Orders, Settings
   - Admin panel: Dashboard, Products, Orders, Customers, Users, Analytics, Finance, Vendors

3. **UI Components**: 
   - Utilizes a combination of custom components and shadcn/ui library
   - Consistent design system using Tailwind CSS
   - Responsive design for mobile and desktop

4. **State Management**:
   - React Query for server state and data fetching
   - Context API for application state (auth, theme)

### Backend

1. **Server**: Express.js application located in `/server/` providing RESTful API endpoints.

2. **API Routes**: Structured around resources:
   - Authentication (/api/auth)
   - Products (/api/products)
   - Categories (/api/categories)
   - Cart (/api/cart)
   - Orders (/api/orders)
   - User management (/api/admin/users)
   - Vendor management (/api/admin/vendors)
   - Payment gateways (/api/payment-gateways)

3. **Authentication**: Implemented using Passport.js with a local strategy for username/password authentication, with session storage.

4. **Data Access Layer**: Centralized in the `storage.ts` file, providing an abstraction over database operations.

### Database

1. **Schema**: Defined in `/shared/schema.ts` using Drizzle ORM schema declarations.

2. **Main Entities**:
   - Users
   - Products
   - Categories
   - Orders
   - Order Items
   - Carts
   - Cart Items
   - Wishlist
   - Vendors
   - Reviews
   - Coupons
   - Payment Gateways

3. **Relationships**:
   - One-to-many relationships (e.g., User-Orders, Order-OrderItems)
   - Many-to-many relationships (e.g., User-Products via Wishlist)

4. **Migrations**: Managed through Drizzle Kit with SQL scripts for schema changes.

## Data Flow

1. **User Authentication**:
   - User submits credentials through the login form
   - Backend validates credentials using Passport.js
   - On success, a session is created and stored
   - Frontend receives authentication state and updates UI

2. **Product Browsing**:
   - Frontend fetches products from the backend API
   - Products can be filtered, sorted, and searched
   - Product details page fetches individual product data

3. **Cart Management**:
   - Products added to cart are stored in the database for authenticated users
   - Cart operations (add, update, remove) are processed through API calls
   - Cart summary and checkout flow use the cart data

4. **Checkout Process**:
   - User enters shipping and payment information
   - Order is created in the database
   - Payment is processed through integrated payment gateways
   - Order confirmation is displayed to the user

5. **Admin Operations**:
   - Admin users have access to the admin panel
   - CRUD operations for products, categories, orders, etc.
   - Analytics data is fetched from the backend
   - Settings can be configured and stored

## External Dependencies

### Frontend Libraries
- React and React DOM: UI library
- Wouter: Lightweight routing library
- React Query: Data fetching and caching
- Radix UI: Accessible UI primitives
- Tailwind CSS: Utility-first CSS framework
- React Hook Form: Form handling
- Zod: Schema validation
- Lucide React: Icon library
- Nivo: Data visualization components

### Backend Libraries
- Express: Web framework
- Passport: Authentication middleware
- Bcrypt: Password hashing
- Drizzle ORM: Database ORM
- Neon Serverless: PostgreSQL client

### Payment Processing
- Stripe: Credit card processing
- PayPal: Alternative payment method

## Deployment Strategy

The application is configured for deployment on Replit, as indicated by the `.replit` configuration file. The deployment process includes:

1. **Build Process**:
   - Frontend: Vite builds the React application into static assets
   - Backend: esbuild bundles the server code

2. **Runtime Configuration**:
   - Environment variables for database connection, session secrets, etc.
   - Production mode settings for optimized performance

3. **Database**:
   - PostgreSQL database provided by Replit
   - Connection managed through environment variables

4. **Serving**:
   - Static assets served by the Express server from the `dist/public` directory
   - API endpoints handled by the Express application
   - Port configuration for handling HTTP requests

5. **Development Workflow**:
   - Hot module replacement during development
   - Separate development and production configurations
   - Database seeding for development environments