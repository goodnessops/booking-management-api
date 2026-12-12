# Booking Management API

A RESTful Booking Management API built with Node.js, Express.js and MongoDB. The system provides user authentication, role-based access control, service management, availability scheduling, booking operations, and invoice generation with PDF downloads.

## Technologies Used

- Node.js
- Express.js
- MongoDB
- Mongoose
- JavaScript
- JSON Web Token (JWT)
- bcryptjs
- PDFKit
- Resend
- Postman

## Features

- User Registration and Authentication
- JWT-Based Authentication
- Role-Based Access Control
- Customer and Admin Roles
- Service and Category Management
- Availability Scheduling
- Available Time Slot Retrieval
- Booking Creation and Management
- Booking Rescheduling
- Booking Cancellation
- Booking Status Management
- Invoice Generation
- PDF Invoice Downloads
- Protected API Routes
- Input Validation and Error Handling

## User Roles

### Admin
- Manage services and categories.
- Manage availability schedules.
- View and manage bookings.
- Update booking statuses.
- Generate and manage invoices.

### Customer
- Register and log in.
- Browse available services.
- View available booking slots.
- Create bookings.
- View personal bookings.
- Reschedule or cancel bookings.
- Access personal invoices.

## API Endpoints

### General
| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | API welcome message |

### Authentication
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a customer |
| POST | `/api/auth/login` | Log in a user |

### Categories and Services
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/categories` | Retrieve categories |
| GET | `/api/services` | Retrieve available services |
| GET | `/api/services/:id` | Retrieve an individual service |

### Availability
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/availability/schedule` | View availability schedule |
| PUT | `/api/availability/schedule` | Update availability schedule |
| GET | `/api/availability/slots` | Retrieve available booking slots |

### Bookings
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/bookings` | Create a booking |
| GET | `/api/bookings` | Retrieve bookings |
| GET | `/api/bookings/:id` | Retrieve an individual booking |
| PUT | `/api/bookings/:id` | Update or reschedule a booking |
| PATCH | `/api/bookings/:id/cancel` | Cancel a booking |
| PATCH | `/api/bookings/:id/status` | Update booking status |

### Invoices
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/invoices` | Generate an invoice |
| GET | `/api/invoices` | Retrieve invoices |
| GET | `/api/invoices/:id` | Retrieve an individual invoice |
| GET | `/api/invoices/:id/download` | Download invoice as PDF |

**Note:** Some endpoints require authentication and specific user roles. The availability slots endpoint accepts a date and service ID as query parameters.

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/goodnessops/booking-management-api.git
```

### 2. Navigate into the Project

```bash
cd booking-management-api
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the project root directory.

Add the following:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/booking_api
JWT_SECRET=your_jwt_secret
RESEND_API_KEY=your_resend_api_key
EMAIL_FROM=your_sender_email
```

Replace the placeholder values with your actual configuration.

### 5. Start the Server

```bash
node server.js
```

If Nodemon is installed:

```bash
npx nodemon server.js
```

## Testing

The API was tested using Postman.

Testing covered:

- Customer registration and login.
- Admin authentication.
- Service and category retrieval.
- Availability schedule and slot retrieval.
- Booking creation and retrieval.
- Booking rescheduling and cancellation.
- Booking status updates.
- Invoice generation and retrieval.
- PDF invoice downloads.
- Invalid login attempts.
- Unauthorized access.
- Role-based access restrictions.
- Invalid booking requests.

## Screenshots

Postman screenshots demonstrating the API functionality are available in the `screenshots` folder.

### Example Screenshot Sections

Add your screenshots here using their actual filenames:

```markdown
![User Registration](screenshots/user-registration.png)

![User Login](screenshots/user-login.png)

![Service Listing](screenshots/service-list.png)

![Booking Creation](screenshots/booking-creation.png)

![Invoice Generation](screenshots/invoice-generation.png)
```

## Known Limitations

- No integrated payment gateway.
- Email delivery has not been successfully verified.
- No frontend user interface.
- No production deployment.
- No comprehensive automated testing suite.
- Booking availability and concurrency have not been validated under production-scale traffic.

## Project Status

Completed as a backend development portfolio project.

## Author

**Goodness Ufot**

GitHub: https://github.com/goodnessops
