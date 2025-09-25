# StyleHub E-Commerce API Collections - User Side

This document provides a comprehensive list of all API endpoints available for the user-facing side of the application with their expected JSON responses.

## Authentication APIs

### Get Current User
```
GET /api/user
```
**Response (200 OK):**
```json
{
  "id": 5,
  "username": "customer",
  "email": "customer@stylehub.com",
  "role": "customer"
}
```
**Response (401 Unauthorized):**
```json
null
```

### Register New User
```
POST /api/register
```
**Request Body:**
```json
{
  "username": "newuser",
  "email": "newuser@example.com",
  "password": "password123",
  "confirmPassword": "password123"
}
```
**Response (201 Created):**
```json
{
  "id": 10,
  "username": "newuser",
  "email": "newuser@example.com",
  "role": "customer"
}
```
**Response (400 Bad Request):**
```json
{
  "message": "Username already exists"
}
```
or
```json
{
  "message": "Email already exists"
}
```
or
```json
{
  "message": "Passwords do not match"
}
```

### Login User
```
POST /api/login
```
**Request Body:**
```json
{
  "username": "customer",
  "password": "password123"
}
```
**Response (200 OK):**
```json
{
  "id": 5,
  "username": "customer",
  "email": "customer@stylehub.com",
  "role": "customer"
}
```
**Response (401 Unauthorized):**
```json
{
  "message": "Invalid username or password"
}
```

### Logout User
```
POST /api/logout
```
**Response (200 OK):**
```json
{
  "message": "Logged out successfully"
}
```

## Product APIs

### List Products
```
GET /api/products
```
**Query Parameters:**
- `categoryId`: Filter by category ID (number or array of numbers)
- `featured`: Filter featured products (boolean)
- `limit`: Limit number of results (number)
- `offset`: Pagination offset (number)
- `search`: Search term (string)
- `minPrice`: Minimum price (number)
- `maxPrice`: Maximum price (number)
- `sort`: Sorting criteria (string)
- `isNew`: Filter new products (boolean)
- `sale`: Filter products on sale (boolean)

**Response (200 OK):**
```json
[
  {
    "id": 11,
    "name": "Floral Summer Dress",
    "slug": "floral-summer-dress",
    "description": "A lightweight floral dress perfect for summer days.",
    "price": 49.99,
    "comparePrice": 69.99,
    "categoryId": 6,
    "vendorId": null,
    "images": [
      "https://images.pexels.com/photos/985635/pexels-photo-985635.jpeg",
      "https://images.pexels.com/photos/4210866/pexels-photo-4210866.jpeg"
    ],
    "stock": 50,
    "sku": "WD-001",
    "featured": true,
    "isNew": true,
    "rating": 0,
    "numReviews": 0,
    "variants": null,
    "createdAt": "2025-04-25T07:22:50.100Z"
  },
  {
    "id": 12,
    "name": "Leather Handbag",
    "slug": "leather-handbag",
    "description": "A stylish and durable leather handbag for all occasions.",
    "price": 89.99,
    "comparePrice": 109.99,
    "categoryId": 7,
    "vendorId": null,
    "images": [
      "https://images.pexels.com/photos/5706273/pexels-photo-5706273.jpeg",
      "https://images.pexels.com/photos/8148587/pexels-photo-8148587.jpeg"
    ],
    "stock": 25,
    "sku": "AB-001",
    "featured": true,
    "isNew": false,
    "rating": 0,
    "numReviews": 0,
    "variants": null,
    "createdAt": "2025-04-25T07:22:50.176Z"
  }
]
```

### Get Featured Products
```
GET /api/products/featured
```
**Response (200 OK):**
```json
[
  {
    "id": 11,
    "name": "Floral Summer Dress",
    "slug": "floral-summer-dress",
    "description": "A lightweight floral dress perfect for summer days.",
    "price": 49.99,
    "comparePrice": 69.99,
    "categoryId": 6,
    "vendorId": null,
    "images": [
      "https://images.pexels.com/photos/985635/pexels-photo-985635.jpeg",
      "https://images.pexels.com/photos/4210866/pexels-photo-4210866.jpeg"
    ],
    "stock": 50,
    "sku": "WD-001",
    "featured": true,
    "isNew": true,
    "rating": 0,
    "numReviews": 0,
    "variants": null,
    "createdAt": "2025-04-25T07:22:50.100Z"
  }
]
```

### Get Product by Slug
```
GET /api/products/:slug
```
**Response (200 OK):**
```json
{
  "id": 9,
  "name": "Classic Cotton T-Shirt",
  "slug": "classic-cotton-t-shirt",
  "description": "A comfortable classic cotton t-shirt for everyday wear.",
  "price": 19.99,
  "comparePrice": 24.99,
  "categoryId": 6,
  "vendorId": null,
  "images": [
    "https://images.pexels.com/photos/428340/pexels-photo-428340.jpeg",
    "https://images.pexels.com/photos/1656684/pexels-photo-1656684.jpeg"
  ],
  "stock": 100,
  "sku": "TS-001",
  "featured": false,
  "isNew": false,
  "rating": 4.5,
  "numReviews": 12,
  "variants": null,
  "createdAt": "2025-04-25T07:22:49.871Z"
}
```
**Response (404 Not Found):**
```json
{
  "message": "Product not found"
}
```

### Get Product by ID
```
GET /api/products/id/:id
```
**Response (200 OK):**
```json
{
  "id": 9,
  "name": "Classic Cotton T-Shirt",
  "slug": "classic-cotton-t-shirt",
  "description": "A comfortable classic cotton t-shirt for everyday wear.",
  "price": 19.99,
  "comparePrice": 24.99,
  "categoryId": 6,
  "vendorId": null,
  "images": [
    "https://images.pexels.com/photos/428340/pexels-photo-428340.jpeg",
    "https://images.pexels.com/photos/1656684/pexels-photo-1656684.jpeg"
  ],
  "stock": 100,
  "sku": "TS-001",
  "featured": false,
  "isNew": false,
  "rating": 4.5,
  "numReviews": 12,
  "variants": null,
  "createdAt": "2025-04-25T07:22:49.871Z"
}
```
**Response (404 Not Found):**
```json
{
  "message": "Product not found"
}
```

### Get Product Reviews
```
GET /api/products/:id/reviews
```
**Response (200 OK):**
```json
[
  {
    "id": 3,
    "productId": 9,
    "userId": 5,
    "rating": 5,
    "comment": "Great quality t-shirt, very comfortable!",
    "createdAt": "2025-04-25T07:22:50.302Z",
    "userName": "customer"
  },
  {
    "id": 4,
    "productId": 9,
    "userId": 6,
    "rating": 4,
    "comment": "Good product, but the size runs a bit small.",
    "createdAt": "2025-04-25T07:22:50.378Z",
    "userName": "jane_doe"
  }
]
```

### Get Product Variants
```
GET /api/products/:id/variants
```
**Response (200 OK):**
```json
[
  {
    "id": 1,
    "productId": 9,
    "color": "White",
    "size": "S",
    "price": 19.99,
    "stock": 20,
    "sku": "TS-001-W-S"
  },
  {
    "id": 2,
    "productId": 9,
    "color": "White",
    "size": "M",
    "price": 19.99,
    "stock": 30,
    "sku": "TS-001-W-M"
  },
  {
    "id": 3,
    "productId": 9,
    "color": "Black",
    "size": "M",
    "price": 19.99,
    "stock": 25,
    "sku": "TS-001-B-M"
  }
]
```

### Submit Product Review
```
POST /api/products/:id/reviews
```
**Request Body:**
```json
{
  "rating": 5,
  "comment": "Amazing product, exceeded my expectations!"
}
```
**Response (201 Created):**
```json
{
  "id": 15,
  "productId": 9,
  "userId": 5,
  "rating": 5,
  "comment": "Amazing product, exceeded my expectations!",
  "createdAt": "2025-05-14T04:45:12.123Z"
}
```
**Response (400 Bad Request):**
```json
{
  "message": "Rating is required"
}
```

## Category APIs

### List Categories
```
GET /api/categories
```
**Response (200 OK):**
```json
[
  {
    "id": 6,
    "name": "Clothing",
    "slug": "clothing",
    "description": "Apparel and clothing items"
  },
  {
    "id": 7,
    "name": "Accessories",
    "slug": "accessories",
    "description": "Fashion accessories"
  },
  {
    "id": 8,
    "name": "Footwear",
    "slug": "footwear",
    "description": "Shoes and footwear"
  }
]
```

### Get Category by Slug
```
GET /api/categories/:slug
```
**Response (200 OK):**
```json
{
  "id": 6,
  "name": "Clothing",
  "slug": "clothing",
  "description": "Apparel and clothing items"
}
```
**Response (404 Not Found):**
```json
{
  "message": "Category not found"
}
```

## Cart APIs

### Get Cart
```
GET /api/cart
```
**Response (200 OK):**
```json
{
  "id": 244,
  "items": [
    {
      "id": 341,
      "productId": 9,
      "quantity": 2,
      "variantColor": "White",
      "variantSize": "M",
      "product": {
        "id": 9,
        "name": "Classic Cotton T-Shirt",
        "slug": "classic-cotton-t-shirt",
        "description": "A comfortable classic cotton t-shirt for everyday wear.",
        "price": 19.99,
        "comparePrice": 24.99,
        "categoryId": 6,
        "vendorId": null,
        "images": [
          "https://images.pexels.com/photos/428340/pexels-photo-428340.jpeg",
          "https://images.pexels.com/photos/1656684/pexels-photo-1656684.jpeg"
        ],
        "stock": 100,
        "sku": "TS-001",
        "featured": false,
        "isNew": false,
        "rating": 4.5,
        "numReviews": 12,
        "variants": null,
        "createdAt": "2025-04-25T07:22:49.871Z"
      }
    }
  ]
}
```

### Add to Cart
```
POST /api/cart
```
**Request Body:**
```json
{
  "productId": 9,
  "quantity": 1,
  "variantColor": "White",
  "variantSize": "M"
}
```
**Response (201 Created):**
```json
{
  "id": 341,
  "cartId": 244,
  "productId": 9,
  "quantity": 1,
  "variantColor": "White",
  "variantSize": "M"
}
```
**Response (400 Bad Request):**
```json
{
  "message": "Product ID and quantity are required"
}
```
**Response (404 Not Found):**
```json
{
  "message": "Product not found"
}
```

### Update Cart Item
```
PUT /api/cart/:id
```
**Request Body:**
```json
{
  "quantity": 3
}
```
**Response (200 OK):**
```json
{
  "id": 341,
  "cartId": 244,
  "productId": 9,
  "quantity": 3,
  "variantColor": "White",
  "variantSize": "M"
}
```
**Response (404 Not Found):**
```json
{
  "message": "Cart item not found"
}
```

### Remove Cart Item
```
DELETE /api/cart/:id
```
**Response (204 No Content)**

### Clear Cart
```
DELETE /api/cart
```
**Response (204 No Content)**

## Wishlist APIs

### Get Wishlist
```
GET /api/wishlist
```
**Response (200 OK):**
```json
[
  {
    "id": 9,
    "name": "Classic Cotton T-Shirt",
    "slug": "classic-cotton-t-shirt",
    "description": "A comfortable classic cotton t-shirt for everyday wear.",
    "price": 19.99,
    "comparePrice": 24.99,
    "categoryId": 6,
    "vendorId": null,
    "images": [
      "https://images.pexels.com/photos/428340/pexels-photo-428340.jpeg",
      "https://images.pexels.com/photos/1656684/pexels-photo-1656684.jpeg"
    ],
    "stock": 100,
    "sku": "TS-001",
    "featured": false,
    "isNew": false,
    "rating": 4.5,
    "numReviews": 12,
    "variants": null,
    "createdAt": "2025-04-25T07:22:49.871Z"
  }
]
```
**Response (401 Unauthorized):**
```json
{
  "message": "Unauthorized"
}
```

### Add to Wishlist
```
POST /api/wishlist
```
**Request Body:**
```json
{
  "productId": 11
}
```
**Response (201 Created):**
```json
{
  "id": 42,
  "userId": 5,
  "productId": 11
}
```
**Response (404 Not Found):**
```json
{
  "message": "Product not found"
}
```

### Remove from Wishlist
```
DELETE /api/wishlist/:id
```
**Response (204 No Content)**

## Order APIs

### List User Orders
```
GET /api/orders
```
**Response (200 OK):**
```json
[
  {
    "id": 5,
    "userId": 5,
    "total": 119.97,
    "status": "processing",
    "paymentMethod": "credit_card",
    "paymentStatus": "paid",
    "shippingAddress": "123 Main St, Apt 4B, New York, NY 10001",
    "createdAt": "2025-05-10T14:30:45.123Z"
  },
  {
    "id": 8,
    "userId": 5,
    "total": 49.99,
    "status": "shipped",
    "paymentMethod": "paypal",
    "paymentStatus": "paid",
    "shippingAddress": "123 Main St, Apt 4B, New York, NY 10001",
    "createdAt": "2025-05-01T09:15:22.456Z"
  }
]
```
**Response (401 Unauthorized):**
```json
{
  "message": "Unauthorized"
}
```

### Get Order Details
```
GET /api/orders/:id
```
**Response (200 OK):**
```json
{
  "id": 5,
  "userId": 5,
  "total": 119.97,
  "status": "processing",
  "paymentMethod": "credit_card",
  "paymentStatus": "paid",
  "shippingAddress": "123 Main St, Apt 4B, New York, NY 10001",
  "createdAt": "2025-05-10T14:30:45.123Z"
}
```
**Response (404 Not Found):**
```json
{
  "message": "Order not found"
}
```

### Get Order Items
```
GET /api/orders/:id/items
```
**Response (200 OK):**
```json
[
  {
    "id": 12,
    "orderId": 5,
    "productId": 9,
    "quantity": 2,
    "price": 19.99,
    "variantColor": "White",
    "variantSize": "M"
  },
  {
    "id": 13,
    "orderId": 5,
    "productId": 12,
    "quantity": 1,
    "price": 89.99,
    "variantColor": null,
    "variantSize": null
  }
]
```

### Create Order
```
POST /api/orders
```
**Request Body:**
```json
{
  "items": [
    {
      "productId": 9,
      "quantity": 2,
      "variantColor": "White",
      "variantSize": "M"
    }
  ],
  "shippingAddress": "123 Main St, Apt 4B, New York, NY 10001",
  "paymentMethod": "credit_card",
  "couponCode": "SUMMER10"
}
```
**Response (201 Created):**
```json
{
  "id": 10,
  "userId": 5,
  "total": 35.98,
  "status": "pending",
  "paymentMethod": "credit_card",
  "paymentStatus": "unpaid",
  "shippingAddress": "123 Main St, Apt 4B, New York, NY 10001",
  "createdAt": "2025-05-14T04:50:22.123Z"
}
```

### Update Order Payment Status
```
PATCH /api/orders/:id/payment-status
```
**Request Body:**
```json
{
  "status": "processing",
  "paymentStatus": "paid"
}
```
**Response (200 OK):**
```json
{
  "id": 10,
  "userId": 5,
  "total": 35.98,
  "status": "processing",
  "paymentMethod": "credit_card",
  "paymentStatus": "paid",
  "shippingAddress": "123 Main St, Apt 4B, New York, NY 10001",
  "createdAt": "2025-05-14T04:50:22.123Z"
}
```

## Payment APIs

### Initialize Payment
```
POST /api/payment/initialize
```
**Request Body:**
```json
{
  "paymentMethod": "credit_card",
  "amount": 35.98,
  "orderId": 10
}
```
**Response (200 OK):**
```json
{
  "clientSecret": "pi_3NpF9SI9T5uqF2Ys1MMiR2Js_secret_wSKoBFvGFwzH9UEV69XGQsFAU",
  "paymentIntentId": "pi_3NpF9SI9T5uqF2Ys1MMiR2Js"
}
```
**Response (400 Bad Request):**
```json
{
  "message": "Payment method, amount, and order ID are required"
}
```
**Response (404 Not Found):**
```json
{
  "message": "Payment gateway 'credit_card' not found"
}
```

## Coupon APIs

### List Coupons
```
GET /api/coupons
```
**Response (200 OK):**
```json
[
  {
    "id": 1,
    "code": "WELCOME10",
    "discountType": "percentage",
    "discountValue": 10,
    "minimumPurchase": 0,
    "expiresAt": "2025-12-31T23:59:59.999Z",
    "isActive": true
  },
  {
    "id": 2,
    "code": "SUMMER20",
    "discountType": "percentage",
    "discountValue": 20,
    "minimumPurchase": 50,
    "expiresAt": "2025-08-31T23:59:59.999Z",
    "isActive": true
  }
]
```

### Validate Coupon
```
GET /api/coupons/validate?code=WELCOME10&total=100
```
**Response (200 OK):**
```json
{
  "id": 1,
  "code": "WELCOME10",
  "discountType": "percentage",
  "discountValue": 10,
  "minimumPurchase": 0,
  "expiresAt": "2025-12-31T23:59:59.999Z",
  "isActive": true,
  "calculatedDiscount": 10
}
```
**Response (404 Not Found):**
```json
{
  "message": "Coupon not found"
}
```
**Response (400 Bad Request):**
```json
{
  "message": "Coupon has expired"
}
```
or
```json
{
  "message": "Minimum purchase amount not met"
}
```

## Language and Translations APIs

### List Languages
```
GET /api/languages
```
**Response (200 OK):**
```json
[
  {
    "id": 1,
    "code": "en",
    "name": "English",
    "isActive": true,
    "isDefault": true
  },
  {
    "id": 2,
    "code": "es",
    "name": "Spanish",
    "isActive": true,
    "isDefault": false
  }
]
```

### Get Default Language
```
GET /api/languages/default
```
**Response (200 OK):**
```json
{
  "id": 1,
  "code": "en",
  "name": "English",
  "isActive": true,
  "isDefault": true
}
```

### Get Language by Code
```
GET /api/languages/code/:code
```
**Response (200 OK):**
```json
{
  "id": 2,
  "code": "es",
  "name": "Spanish",
  "isActive": true,
  "isDefault": false
}
```
**Response (404 Not Found):**
```json
{
  "message": "Language not found"
}
```

### Get Translations
```
GET /api/languages/:languageId/translations
```
**Query Parameters:**
- `namespace`: Optional namespace for specific translation groups

**Response (200 OK):**
```json
[
  {
    "id": 4,
    "languageId": 1,
    "namespace": "common",
    "key": "cart",
    "value": "Cart"
  },
  {
    "id": 5,
    "languageId": 1,
    "namespace": "common",
    "key": "wishlist",
    "value": "Wishlist"
  },
  {
    "id": 6,
    "languageId": 1,
    "namespace": "common",
    "key": "account",
    "value": "Account"
  }
]
```