# ShopEase - Full Stack E-Commerce Mobile Application


## Download Android Application

[![Download ShopEase APK](https://img.shields.io/badge/Download-ShopEase.apk-2EA44F?style=for-the-badge&logo=android&logoColor=white)](https://github.com/Anand-Leo/ShopEase/releases/download/v1.0.0/ShopEase.apk)

**Version:** 1.0.0 | **Platform:** Android | **Size:** 76.1 MB

Download, install and start shopping directly.

- No Expo Go required
- No source code compilation required
- No local backend setup required
- Internet connection required

[View Release and Installation Instructions](https://github.com/Anand-Leo/ShopEase/releases/tag/v1.0.0)

---


ShopEase is a modern, full-stack e-commerce mobile application
that provides a seamless shopping experience, from product
discovery to order placement.

Built with React Native, Expo, Spring Boot and MySQL, the
application combines a premium user interface with a RESTful
backend and JWT-based authentication.

## Features

### Authentication
- Animated splash screen
- User registration and login
- JWT-based authentication
- Persistent login sessions
- Forgot password and password reset
- Input validation and error handling

### Product Discovery
- Modern home screen
- Promotional banners and special offers
- Product categories
- Featured and trending products
- Product search, filtering and sorting
- Detailed product information
- Stock availability
- Product ratings and discounts

### Shopping Cart
- Add products to cart
- Update product quantities
- Remove products
- Automatic price calculation
- Persistent server-side cart
- Dynamic cart badge

### Checkout and Orders
- Delivery address validation
- Automatic checkout form filling
- Save delivery address for future orders
- Cash on Delivery payment option
- Order summary and confirmation
- Automatic inventory updates
- Order history and delivery details

### Customer Profile
- View and edit personal information
- Update name and phone number
- Manage saved delivery address
- Real-time profile synchronization
- Secure logout

### User Experience
- Premium cream, black and gold theme
- Reusable UI components
- Loading indicators
- Toast notifications
- Empty states and error handling
- Pull-to-refresh
- Stack and bottom-tab navigation

## Technology Stack

| Layer | Technologies |
|---|---|
| Mobile Application | React Native, Expo |
| Navigation | React Navigation |
| Styling | Styled Components, React Native StyleSheet |
| State Management | React Context API |
| API Communication | Axios |
| Local Storage | AsyncStorage |
| Backend | Java 21, Spring Boot |
| Security | Spring Security, JWT, BCrypt |
| ORM | Spring Data JPA, Hibernate |
| Database | MySQL 8 |
| Build Tool | Maven |
| Version Control | Git and GitHub |

## System Architecture

```text
React Native Mobile Application
              |
         Axios / HTTP
              |
       Spring Boot REST API
              |
     Spring Security and JWT
              |
         Service Layer
              |
       JPA Repository Layer
              |
          MySQL Database
```

## Project Structure

```text
ShopEase/
|-- backend/
|   |-- src/main/java/com/shopease/backend/
|   |   |-- controller/
|   |   |-- service/
|   |   |-- repository/
|   |   |-- entity/
|   |   |-- dto/
|   |   |-- security/
|   |   |-- config/
|   |   |-- exception/
|   |-- src/main/resources/
|   |-- pom.xml
|   |-- mvnw.cmd
|
|-- frontend/
|   |-- src/
|   |   |-- components/
|   |   |-- screens/
|   |   |-- navigation/
|   |   |-- context/
|   |   |-- services/
|   |   |-- theme/
|   |-- assets/
|   |-- App.js
|   |-- package.json
|   |-- .env.example
|
|-- database/
|   |-- schema.sql
|   |-- products.sql
|   |-- setup.sql
|
|-- screenshots/
|-- .gitignore
|-- README.md
```

## Prerequisites

- Java Development Kit 21
- Node.js and npm compatible with the project's Expo SDK
- MySQL Server 8
- Git
- Expo Go on an Android device, compatible with the Expo SDK
- A computer and mobile device connected to the same network

## Installation and Setup

### 1. Clone the Repository

Clone this repository using GitHub's Code button.

Open a terminal in the ShopEase project directory.

### 2. Configure the MySQL Database

Start MySQL Server.

Open MySQL Workbench and execute:

    database/setup.sql

The script creates the shopease_db database, required tables
and six sample products.

WARNING: The setup script contains table replacement statements.
Use it for a fresh installation, not an existing production database.

No customer accounts, passwords or order records are included
in the exported sample data.

### 3. Start the Spring Boot Backend

Open PowerShell in the project directory:

```powershell
cd backend

$env:DB_PASSWORD = Read-Host "Enter MySQL password"

$bytes = New-Object byte[] 32
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$rng.GetBytes($bytes)
$env:JWT_SECRET = [Convert]::ToBase64String($bytes)
$rng.Dispose()

.\mvnw.cmd spring-boot:run
```

The default database username is root. To use a different
username, set the DB_USERNAME environment variable.

The backend runs at:

    http://localhost:8080

Test the public product API:

    http://localhost:8080/api/products

Keep the same JWT secret between restarts if existing
authentication sessions need to remain valid.

### 4. Configure the Mobile Application

Open a separate terminal:

```powershell
cd frontend
npm ci
Copy-Item .env.example .env
```

Find the computer's local IPv4 address:

```powershell
ipconfig
```

Update the frontend/.env file:

```env
EXPO_PUBLIC_API_URL=http://YOUR_COMPUTER_IP:8080/api
```

Replace YOUR_COMPUTER_IP with the actual IPv4 address.

For a physical mobile device, do not use localhost.

Ensure that the computer and mobile device are connected
to the same network and that the firewall permits access
to the backend on port 8080.

### 5. Run the Mobile Application

```powershell
npx expo start
```

Scan the QR code using Expo Go.

Register a new account to explore the application.

## REST API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/register | Register a customer |
| POST | /api/auth/login | Authenticate a customer |
| POST | /api/auth/forgot-password | Request password reset |
| POST | /api/auth/reset-password | Reset password |

### Products

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/products | Retrieve products |
| GET | /api/products/{id} | Retrieve product details |
| GET | /api/products/featured | Featured products |
| GET | /api/products/trending | Trending products |
| GET | /api/products/categories | Product categories |

Product listing supports optional category and search
query parameters.

### Shopping Cart

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/cart | Retrieve customer cart |
| POST | /api/cart | Add product to cart |
| PUT | /api/cart/{id}?quantity=2 | Update item quantity |
| DELETE | /api/cart/{id} | Remove cart item |

### Orders

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/order | Place an order |
| GET | /api/order | Retrieve order history |

### Customer Profile

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/profile | Retrieve customer profile |
| PUT | /api/profile | Update customer profile |

Protected endpoints require:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

## Database Design

The application uses relational database tables for:

- Users
- Products
- Cart items
- Orders
- Order items
- Password reset tokens

Orders preserve purchased product information and delivery
details independently of future profile changes.

## Security Features

- BCrypt password hashing
- JWT-based authentication
- Protected customer-specific API endpoints
- Backend request validation
- Environment-based database credentials
- Environment-based JWT signing secret
- Expiring, single-use password reset tokens
- Customer-specific cart and order access

## Testing

The application has been manually tested for:

- Registration and login
- Invalid login credentials
- Persistent authentication sessions
- Product search, filtering and sorting
- Product details
- Cart quantity updates and removal
- Checkout validation
- Successful order placement
- Order history
- Profile editing
- Saved address persistence
- Automatic checkout form filling
- Profile synchronization across screens
- Password reset functionality

## Screenshots

Application screenshots are provided in the screenshots
directory.

## Current Limitations

- Payment is implemented using Cash on Delivery.
  A real online payment gateway is not integrated.
- Password reset uses a development-only reset token
  displayed in the backend console instead of email delivery.
- Sample products include multiple images in a swipeable gallery.
- Product images require an internet connection.
- The application uses a local backend over HTTP for
  development and demonstration.
- Production deployment, automated security testing and
  advanced concurrency testing are outside the current scope.

## Future Enhancements

- Online payment gateway integration
- Email-based password reset
- Wishlist functionality
- Advanced product image zoom and full-screen gallery
- Multiple saved delivery addresses
- Admin dashboard
- Push notifications
- Cloud deployment
- Automated testing

## Author

**Anand Pal**

Aspiring Software Developer

Developed as a full-stack mobile application assignment,
demonstrating mobile development, REST API design, database
integration, authentication and modern user interface design.


## Application Gallery

### Authentication

| Splash Screen | Login | Registration |
|---|---|---|
| <img src="screenshots/01-splash.jpeg" width="240"> | <img src="screenshots/02-login.jpeg" width="240"> | <img src="screenshots/03-register.jpeg" width="240"> |

### Product Discovery

| Home | Explore | Product Details |
|---|---|---|
| <img src="screenshots/04-home.jpeg" width="240"> | <img src="screenshots/05-products.jpeg" width="240"> | <img src="screenshots/06-product-details.jpeg" width="240"> |

### Shopping and Checkout

| Shopping Cart | Checkout | Order Confirmation |
|---|---|---|
| <img src="screenshots/07-cart.jpeg" width="240"> | <img src="screenshots/08-checkout.jpeg" width="240"> | <img src="screenshots/09-order-success.jpeg" width="240"> |

### Customer Account

| Profile | Edit Profile | Order History |
|---|---|---|
| <img src="screenshots/10-profile.jpeg" width="240"> | <img src="screenshots/11-edit-profile.jpeg" width="240"> | <img src="screenshots/12-order-history.jpeg" width="240"> |

### Additional Features

| Password Recovery | Empty Cart | Product Sorting |
|---|---|---|
| <img src="screenshots/13-forgot-password.jpeg" width="240"> | <img src="screenshots/14-empty-cart.jpeg" width="240"> | <img src="screenshots/15-sort-products.jpeg" width="240"> |

### Featured Products

<img src="screenshots/16-featured-products.jpeg" width="280">

### Product Image Carousel

Swipeable product gallery with dynamic pagination,
navigation arrows, and an image counter.

<p align="center">
  <img src="screenshots/17-carousel-second.jpeg" width="260" alt="Product carousel second image" />
  <img src="screenshots/18-carousel-third.jpeg" width="260" alt="Product carousel third image" />
</p>
