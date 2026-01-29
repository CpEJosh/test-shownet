# SHOWNET - AWS Integration Guide for Backend Developers

## Table of Contents
1. [Overview](#overview)
2. [Architecture Diagram](#architecture-diagram)
3. [AWS Services Required](#aws-services-required)
4. [Database Schemas](#database-schemas)
5. [API Endpoints Specification](#api-endpoints-specification)
6. [Lambda Functions](#lambda-functions)
7. [Step-by-Step Integration](#step-by-step-integration)
8. [Testing the Integration](#testing-the-integration)

---

## Overview

SHOWNET is a movie ticketing web application that allows users to:
- Browse available movies
- Select showtimes and dates
- Book tickets with a seat counter
- Generate QR code tickets
- Track activity logs

The frontend is a single HTML file that communicates with AWS backend services via API Gateway.

**Current State**: UI is complete and functional in demo mode  
**Required**: Full AWS backend integration

---

## Architecture Diagram

```
┌─────────────┐
│   Browser   │
│  (HTML/JS)  │
└──────┬──────┘
       │ HTTPS
       ▼
┌─────────────────┐
│  API Gateway    │
│  (REST API)     │
└────────┬────────┘
         │
    ┌────┴────┬────────┬─────────┬──────────┐
    ▼         ▼        ▼         ▼          ▼
┌────────┐ ┌─────┐ ┌─────────┐ ┌────┐  ┌──────┐
│ Lambda │ │ S3  │ │DynamoDB │ │RDS │  │Lambda│
│Movies  │ │     │ │         │ │    │  │QR Gen│
└────────┘ └─────┘ └─────────┘ └────┘  └──────┘
```

---

## AWS Services Required

### 1. **Amazon DynamoDB** (NoSQL Database)
- **Purpose**: Store movies, showtimes, and bookings data
- **Tables**: 3 tables required
- **Pricing**: Free tier includes 25 GB storage

### 2. **Amazon RDS (MySQL)** (Relational Database)
- **Purpose**: Store activity logs
- **Instance**: db.t3.micro (Free tier eligible)
- **Pricing**: Free tier includes 20 GB storage

### 3. **Amazon S3** (Object Storage)
- **Purpose**: Store movie posters and QR code images
- **Buckets**: 2 buckets required
- **Pricing**: Free tier includes 5 GB storage

### 4. **AWS Lambda** (Serverless Functions)
- **Purpose**: Handle business logic
- **Functions**: 7 functions required
- **Runtime**: Node.js 18.x or Python 3.11
- **Pricing**: Free tier includes 1M requests/month

### 5. **Amazon API Gateway** (REST API)
- **Purpose**: Expose Lambda functions as HTTP endpoints
- **Type**: REST API
- **Pricing**: Free tier includes 1M API calls/month

---

## Database Schemas

### DynamoDB Tables

#### Table 1: `Movies`
**Primary Key**: `movieId` (String)

| Attribute     | Type   | Description                      |
|---------------|--------|----------------------------------|
| movieId       | String | Unique movie identifier (PK)     |
| title         | String | Movie title                      |
| actors        | String | Main cast/actors                 |
| description   | String | Movie description                |
| genre         | String | Genre (comma-separated)          |
| runtime       | String | Duration (e.g., "2h 30min")      |
| posterUrl     | String | S3 URL to movie poster image     |
| createdAt     | String | ISO timestamp                    |

**Example Item**:
```json
{
  "movieId": "movie1",
  "title": "The Grand Adventure",
  "actors": "John Doe, Jane Smith",
  "description": "An epic journey through uncharted territories...",
  "genre": "Action, Adventure, Drama",
  "runtime": "2h 30min",
  "posterUrl": "https://shownet-posters.s3.amazonaws.com/movie1.jpg",
  "createdAt": "2026-01-25T10:00:00Z"
}
```

---

#### Table 2: `Showtimes`
**Primary Key**: `showtimeId` (String)  
**Global Secondary Index**: `movieId-date-index`
- Partition Key: `movieId`
- Sort Key: `date`

| Attribute     | Type   | Description                      |
|---------------|--------|----------------------------------|
| showtimeId    | String | Unique showtime identifier (PK)  |
| movieId       | String | Reference to movie (GSI)         |
| date          | String | Date (YYYY-MM-DD) (GSI Sort Key) |
| time          | String | Time (e.g., "7:00 PM")           |
| availableSeats| Number | Total seats available            |

**Example Item**:
```json
{
  "showtimeId": "show123",
  "movieId": "movie1",
  "date": "2026-01-26",
  "time": "7:00 PM",
  "availableSeats": 100
}
```

---

#### Table 3: `Bookings`
**Primary Key**: `bookingId` (String)  
**Global Secondary Index**: `userId-index`
- Partition Key: `userId`

| Attribute     | Type   | Description                      |
|---------------|--------|----------------------------------|
| bookingId     | String | Unique booking identifier (PK)   |
| userId        | String | Username (GSI Partition Key)     |
| movieId       | String | Reference to movie               |
| movieTitle    | String | Movie title (denormalized)       |
| showtimeId    | String | Reference to showtime            |
| date          | String | Booking date (YYYY-MM-DD)        |
| time          | String | Booking time                     |
| seatCount     | Number | Number of seats booked           |
| timestamp     | String | ISO timestamp                    |
| qrCodeUrl     | String | S3 URL to QR code image          |

**Example Item**:
```json
{
  "bookingId": "BOOK-1737835200000",
  "userId": "john_doe",
  "movieId": "movie1",
  "movieTitle": "The Grand Adventure",
  "showtimeId": "show123",
  "date": "2026-01-26",
  "time": "7:00 PM",
  "seatCount": 2,
  "timestamp": "2026-01-25T14:30:00Z",
  "qrCodeUrl": "https://shownet-qrcodes.s3.amazonaws.com/BOOK-1737835200000.png"
}
```

---

### RDS MySQL Schema

#### Table: `activity_logs`

```sql
CREATE TABLE activity_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    userId VARCHAR(255) NOT NULL,
    action VARCHAR(255) NOT NULL,
    details TEXT,
    timestamp DATETIME NOT NULL,
    INDEX idx_userId (userId),
    INDEX idx_timestamp (timestamp)
);
```

**Example Row**:
```sql
INSERT INTO activity_logs (userId, action, details, timestamp) 
VALUES ('john_doe', 'BOOKING_CREATED', 'User john_doe booked 2 seat(s) for The Grand Adventure', '2026-01-25 14:30:00');
```

---

## API Endpoints Specification

**Base URL**: `https://{api-id}.execute-api.{region}.amazonaws.com/prod`

### 1. GET /movies
**Purpose**: Retrieve all available movies

**Request**: No parameters required

**Response** (200 OK):
```json
{
  "movies": [
    {
      "id": "movie1",
      "title": "The Grand Adventure",
      "actors": "John Doe, Jane Smith",
      "description": "An epic journey through uncharted territories...",
      "genre": "Action, Adventure, Drama",
      "runtime": "2h 30min",
      "posterUrl": "https://shownet-posters.s3.amazonaws.com/movie1.jpg"
    }
  ]
}
```

**Lambda Function**: `getMovies`

---

### 2. GET /showtimes
**Purpose**: Get showtimes for a specific movie and date

**Query Parameters**:
- `movieId` (required): Movie identifier
- `date` (required): Date in YYYY-MM-DD format

**Request Example**:
```
GET /showtimes?movieId=movie1&date=2026-01-26
```

**Response** (200 OK):
```json
{
  "showtimes": [
    {
      "id": "show123",
      "time": "10:00 AM",
      "availableSeats": 100
    },
    {
      "id": "show124",
      "time": "1:00 PM",
      "availableSeats": 95
    }
  ]
}
```

**Lambda Function**: `getShowtimes`

---

### 3. GET /seats
**Purpose**: Get occupied seats for a specific showtime

**Query Parameters**:
- `movieId` (required): Movie identifier
- `showtimeId` (required): Showtime identifier

**Request Example**:
```
GET /seats?movieId=movie1&showtimeId=show123
```

**Response** (200 OK):
```json
{
  "occupiedSeats": [1, 5, 12, 15, 23],
  "totalSeats": 100,
  "availableSeats": 95
}
```

**Lambda Function**: `getSeats`

**Note**: This endpoint is optional in current frontend implementation since we're using a seat counter instead of seat selection grid.

---

### 4. POST /bookings
**Purpose**: Create a new booking

**Request Body**:
```json
{
  "userId": "john_doe",
  "movieId": "movie1",
  "movieTitle": "The Grand Adventure",
  "showtimeId": "show123",
  "date": "2026-01-26",
  "time": "7:00 PM",
  "seatCount": 2,
  "timestamp": "2026-01-25T14:30:00Z"
}
```

**Response** (201 Created):
```json
{
  "success": true,
  "bookingId": "BOOK-1737835200000",
  "message": "Booking created successfully"
}
```

**Lambda Function**: `createBooking`

**Additional Actions**:
1. Insert booking into DynamoDB `Bookings` table
2. Update `availableSeats` in `Showtimes` table
3. Log activity to RDS MySQL

---

### 5. POST /qrcode
**Purpose**: Generate QR code for booking

**Request Body**:
```json
{
  "bookingId": "BOOK-1737835200000",
  "movieTitle": "The Grand Adventure",
  "date": "2026-01-26",
  "time": "7:00 PM",
  "seatCount": 2,
  "userId": "john_doe"
}
```

**Response** (200 OK):
```json
{
  "qrCodeUrl": "https://shownet-qrcodes.s3.amazonaws.com/BOOK-1737835200000.png"
}
```

**Lambda Function**: `generateQRCode`

**Implementation Notes**:
- Use a QR code library (e.g., `qrcode` for Node.js, `qrcode` for Python)
- Generate QR code image containing booking information
- Upload image to S3 bucket
- Return public URL

---

### 6. POST /logs
**Purpose**: Log user activity

**Request Body**:
```json
{
  "userId": "john_doe",
  "action": "BOOKING_CREATED",
  "details": "User john_doe booked 2 seat(s) for The Grand Adventure",
  "timestamp": "2026-01-25T14:30:00Z"
}
```

**Response** (201 Created):
```json
{
  "success": true,
  "message": "Activity logged"
}
```

**Lambda Function**: `logActivity`

---

### 7. GET /logs
**Purpose**: Retrieve activity logs (optional, for admin dashboard)

**Query Parameters**:
- `userId` (optional): Filter by user
- `limit` (optional): Number of logs to return (default: 50)

**Response** (200 OK):
```json
{
  "logs": [
    {
      "id": 1,
      "userId": "john_doe",
      "action": "BOOKING_CREATED",
      "details": "User john_doe booked 2 seat(s) for The Grand Adventure",
      "timestamp": "2026-01-25T14:30:00Z"
    }
  ]
}
```

**Lambda Function**: `getLogs`

---

## Lambda Functions

### Function 1: `getMovies`
**Runtime**: Node.js 18.x or Python 3.11  
**Memory**: 256 MB  
**Timeout**: 10 seconds  

**Pseudo Code**:
```javascript
exports.handler = async (event) => {
    // 1. Scan DynamoDB Movies table
    // 2. Return all movies
    // 3. Enable CORS headers
}
```

**IAM Permissions Required**:
- `dynamodb:Scan` on Movies table

---

### Function 2: `getShowtimes`
**Runtime**: Node.js 18.x or Python 3.11  
**Memory**: 256 MB  
**Timeout**: 10 seconds  

**Pseudo Code**:
```javascript
exports.handler = async (event) => {
    // 1. Extract movieId and date from query parameters
    // 2. Query DynamoDB Showtimes table using GSI (movieId-date-index)
    // 3. Return showtimes for that movie and date
    // 4. Enable CORS headers
}
```

**IAM Permissions Required**:
- `dynamodb:Query` on Showtimes table

---

### Function 3: `getSeats`
**Runtime**: Node.js 18.x or Python 3.11  
**Memory**: 256 MB  
**Timeout**: 10 seconds  

**Pseudo Code**:
```javascript
exports.handler = async (event) => {
    // 1. Extract movieId and showtimeId from query parameters
    // 2. Query Bookings table for this showtime
    // 3. Calculate occupied seats from bookings
    // 4. Return occupied seats array
    // 5. Enable CORS headers
}
```

**IAM Permissions Required**:
- `dynamodb:Query` on Bookings table

---

### Function 4: `createBooking`
**Runtime**: Node.js 18.x or Python 3.11  
**Memory**: 512 MB  
**Timeout**: 30 seconds  

**Pseudo Code**:
```javascript
exports.handler = async (event) => {
    // 1. Parse booking data from request body
    // 2. Generate unique bookingId (e.g., BOOK-{timestamp})
    // 3. Insert booking into DynamoDB Bookings table
    // 4. Update availableSeats in Showtimes table (decrement)
    // 5. Log activity to RDS MySQL
    // 6. Return bookingId
    // 7. Enable CORS headers
}
```

**IAM Permissions Required**:
- `dynamodb:PutItem` on Bookings table
- `dynamodb:UpdateItem` on Showtimes table
- VPC access for RDS connection (if RDS is in VPC)

**Environment Variables**:
- `DB_HOST`: RDS endpoint
- `DB_USER`: MySQL username
- `DB_PASSWORD`: MySQL password
- `DB_NAME`: Database name

---

### Function 5: `generateQRCode`
**Runtime**: Node.js 18.x or Python 3.11  
**Memory**: 512 MB  
**Timeout**: 30 seconds  

**Pseudo Code**:
```javascript
// Node.js example
const QRCode = require('qrcode');
const AWS = require('aws-sdk');
const s3 = new AWS.S3();

exports.handler = async (event) => {
    // 1. Parse booking data from request body
    // 2. Generate QR code as image buffer
    const qrData = JSON.stringify(event.body);
    const qrBuffer = await QRCode.toBuffer(qrData, { width: 300 });
    
    // 3. Upload to S3
    const key = `${event.body.bookingId}.png`;
    await s3.putObject({
        Bucket: 'shownet-qrcodes',
        Key: key,
        Body: qrBuffer,
        ContentType: 'image/png',
        ACL: 'public-read'
    }).promise();
    
    // 4. Return S3 URL
    const qrCodeUrl = `https://shownet-qrcodes.s3.amazonaws.com/${key}`;
    
    // 5. Update booking in DynamoDB with qrCodeUrl
    
    // 6. Return URL
    return {
        statusCode: 200,
        headers: { 'Access-Control-Allow-Origin': '*' },
        body: JSON.stringify({ qrCodeUrl })
    };
}
```

**IAM Permissions Required**:
- `s3:PutObject` on shownet-qrcodes bucket
- `dynamodb:UpdateItem` on Bookings table

**Lambda Layer Required**:
- Node.js: Install `qrcode` package
- Python: Install `qrcode` and `Pillow` packages

---

### Function 6: `logActivity`
**Runtime**: Node.js 18.x or Python 3.11  
**Memory**: 256 MB  
**Timeout**: 10 seconds  

**Pseudo Code**:
```javascript
const mysql = require('mysql2/promise');

exports.handler = async (event) => {
    // 1. Parse log data from request body
    const { userId, action, details, timestamp } = JSON.parse(event.body);
    
    // 2. Connect to RDS MySQL
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME
    });
    
    // 3. Insert log into activity_logs table
    await connection.execute(
        'INSERT INTO activity_logs (userId, action, details, timestamp) VALUES (?, ?, ?, ?)',
        [userId, action, details, new Date(timestamp)]
    );
    
    await connection.end();
    
    // 4. Return success
    return {
        statusCode: 201,
        headers: { 'Access-Control-Allow-Origin': '*' },
        body: JSON.stringify({ success: true })
    };
}
```

**IAM Permissions Required**:
- VPC access for RDS connection (if RDS is in VPC)

**Environment Variables**:
- `DB_HOST`: RDS endpoint
- `DB_USER`: MySQL username
- `DB_PASSWORD`: MySQL password
- `DB_NAME`: Database name

---

### Function 7: `getLogs`
**Runtime**: Node.js 18.x or Python 3.11  
**Memory**: 256 MB  
**Timeout**: 10 seconds  

**Pseudo Code**:
```javascript
exports.handler = async (event) => {
    // 1. Extract query parameters
    // 2. Connect to RDS MySQL
    // 3. Query activity_logs table
    // 4. Return logs
    // 5. Enable CORS headers
}
```

**IAM Permissions Required**:
- VPC access for RDS connection (if RDS is in VPC)

---

## Step-by-Step Integration

### Phase 1: Setup AWS Infrastructure

#### Step 1: Create DynamoDB Tables
```bash
# Table 1: Movies
aws dynamodb create-table \
    --table-name Movies \
    --attribute-definitions AttributeName=movieId,AttributeType=S \
    --key-schema AttributeName=movieId,KeyType=HASH \
    --billing-mode PAY_PER_REQUEST

# Table 2: Showtimes
aws dynamodb create-table \
    --table-name Showtimes \
    --attribute-definitions \
        AttributeName=showtimeId,AttributeType=S \
        AttributeName=movieId,AttributeType=S \
        AttributeName=date,AttributeType=S \
    --key-schema AttributeName=showtimeId,KeyType=HASH \
    --global-secondary-indexes \
        "IndexName=movieId-date-index,KeySchema=[{AttributeName=movieId,KeyType=HASH},{AttributeName=date,KeyType=RANGE}],Projection={ProjectionType=ALL}" \
    --billing-mode PAY_PER_REQUEST

# Table 3: Bookings
aws dynamodb create-table \
    --table-name Bookings \
    --attribute-definitions \
        AttributeName=bookingId,AttributeType=S \
        AttributeName=userId,AttributeType=S \
    --key-schema AttributeName=bookingId,KeyType=HASH \
    --global-secondary-indexes \
        "IndexName=userId-index,KeySchema=[{AttributeName=userId,KeyType=HASH}],Projection={ProjectionType=ALL}" \
    --billing-mode PAY_PER_REQUEST
```

#### Step 2: Create RDS MySQL Instance
1. Go to AWS Console → RDS → Create Database
2. Choose MySQL 8.0
3. Select Free Tier template
4. Set master username and password
5. Note the endpoint after creation
6. Run SQL schema to create `activity_logs` table

#### Step 3: Create S3 Buckets
```bash
# Bucket 1: Movie Posters
aws s3 mb s3://shownet-posters
aws s3api put-bucket-cors --bucket shownet-posters --cors-configuration file://cors.json

# Bucket 2: QR Codes
aws s3 mb s3://shownet-qrcodes
aws s3api put-public-access-block --bucket shownet-qrcodes --public-access-block-configuration "BlockPublicAcls=false,IgnorePublicAcls=false,BlockPublicPolicy=false,RestrictPublicBuckets=false"
```

**cors.json**:
```json
{
  "CORSRules": [
    {
      "AllowedOrigins": ["*"],
      "AllowedMethods": ["GET", "HEAD"],
      "AllowedHeaders": ["*"],
      "MaxAgeSeconds": 3000
    }
  ]
}
```

---

### Phase 2: Deploy Lambda Functions

#### Step 4: Create IAM Role for Lambda
Create role with policies:
- `AWSLambdaBasicExecutionRole`
- `AmazonDynamoDBFullAccess` (or custom restricted policy)
- `AmazonS3FullAccess` (or custom restricted policy)
- `AWSLambdaVPCAccessExecutionRole` (if RDS is in VPC)

#### Step 5: Deploy Each Lambda Function
For each of the 7 functions:
1. Write the function code
2. Package dependencies (if any)
3. Create Lambda function via AWS Console or CLI
4. Set environment variables (DB credentials, etc.)
5. Configure VPC settings (if needed for RDS access)

**Example Node.js package.json**:
```json
{
  "name": "shownet-lambda",
  "version": "1.0.0",
  "dependencies": {
    "aws-sdk": "^2.1000.0",
    "mysql2": "^3.0.0",
    "qrcode": "^1.5.0"
  }
}
```

---

### Phase 3: Setup API Gateway

#### Step 6: Create REST API
1. Go to API Gateway console
2. Create new REST API
3. Create resources and methods:

```
/movies         → GET  → getMovies Lambda
/showtimes      → GET  → getShowtimes Lambda
/seats          → GET  → getSeats Lambda
/bookings       → POST → createBooking Lambda
/qrcode         → POST → generateQRCode Lambda
/logs           → GET  → getLogs Lambda
/logs           → POST → logActivity Lambda
```

4. Enable CORS for all methods
5. Deploy to `prod` stage
6. Note the Invoke URL

---

### Phase 4: Populate Sample Data

#### Step 7: Add Sample Movies
```bash
# Add movie to DynamoDB
aws dynamodb put-item \
    --table-name Movies \
    --item '{
        "movieId": {"S": "movie1"},
        "title": {"S": "The Grand Adventure"},
        "actors": {"S": "John Doe, Jane Smith"},
        "description": {"S": "An epic journey through uncharted territories..."},
        "genre": {"S": "Action, Adventure, Drama"},
        "runtime": {"S": "2h 30min"},
        "posterUrl": {"S": "https://shownet-posters.s3.amazonaws.com/movie1.jpg"},
        "createdAt": {"S": "2026-01-25T10:00:00Z"}
    }'
```

#### Step 8: Add Sample Showtimes
```bash
# Add showtimes for next 7 days
aws dynamodb put-item \
    --table-name Showtimes \
    --item '{
        "showtimeId": {"S": "show123"},
        "movieId": {"S": "movie1"},
        "date": {"S": "2026-01-26"},
        "time": {"S": "7:00 PM"},
        "availableSeats": {"N": "100"}
    }'
```

---

### Phase 5: Update Frontend

#### Step 9: Configure API URL in HTML
Open `shownet.html` and update line ~680:

```javascript
const API_BASE_URL = 'https://YOUR_API_ID.execute-api.REGION.amazonaws.com/prod';
```

Replace with your actual API Gateway Invoke URL.

#### Step 10: Upload to S3 for Hosting (Optional)
```bash
aws s3 cp shownet.html s3://shownet-website/index.html
aws s3 website s3://shownet-website --index-document index.html
```

---

## Testing the Integration

### Test Checklist

#### ✅ Test 1: Load Movies
1. Open the website
2. Movies should load automatically
3. Check browser console for any errors
4. Verify movie arrows work

**Expected**: 3 demo movies appear with navigation

---

#### ✅ Test 2: Select Showtime
1. Select a date
2. Dropdown should populate with times
3. Select a time

**Expected**: Times like "10:00 AM", "1:00 PM", etc.

---

#### ✅ Test 3: Seat Counter
1. Click arrows to increase/decrease seats
2. Counter should update

**Expected**: Seat count between 0-10

---

#### ✅ Test 4: Login
1. Enter username
2. Click Login
3. Header should update

**Expected**: "Welcome, {username}!" in header

---

#### ✅ Test 5: Book Ticket
1. Login with username
2. Select date, time, and seats
3. Click "Book Now"
4. QR code should appear below buttons

**Expected**: 
- Success toast notification
- QR code displays
- Ticket details show correct information

---

#### ✅ Test 6: Verify in AWS
1. Check DynamoDB Bookings table for new booking
2. Check RDS activity_logs table for log entry
3. Check S3 shownet-qrcodes bucket for QR image

---

#### ✅ Test 7: Cancel Booking
1. Click "Cancel" button
2. Confirm dialog

**Expected**: 
- QR code disappears
- Seat count resets to 0

---

## Common Issues & Troubleshooting

### Issue 1: CORS Errors
**Symptom**: Browser console shows CORS policy error  
**Solution**: 
1. Ensure all API Gateway methods have CORS enabled
2. Lambda functions must return CORS headers:
```javascript
{
  statusCode: 200,
  headers: {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  },
  body: JSON.stringify(data)
}
```

---

### Issue 2: Lambda Timeout
**Symptom**: Functions timeout after 3 seconds  
**Solution**: Increase Lambda timeout to 30 seconds in configuration

---

### Issue 3: RDS Connection Failed
**Symptom**: Cannot connect to RDS from Lambda  
**Solution**: 
1. Ensure Lambda is in same VPC as RDS
2. Security group allows inbound on port 3306
3. RDS endpoint is correct in environment variables

---

### Issue 4: QR Code Not Displaying
**Symptom**: QR placeholder remains  
**Solution**: 
1. Check S3 bucket permissions (public-read ACL)
2. Verify Lambda uploaded file successfully
3. Check CORS configuration on S3 bucket

---

## Sample Lambda Code

### Complete Example: `createBooking` (Node.js)

```javascript
const AWS = require('aws-sdk');
const mysql = require('mysql2/promise');

const dynamodb = new AWS.DynamoDB.DocumentClient();

exports.handler = async (event) => {
    try {
        // Parse request body
        const booking = JSON.parse(event.body);
        
        // Generate unique booking ID
        const bookingId = `BOOK-${Date.now()}`;
        
        // Insert into DynamoDB
        await dynamodb.put({
            TableName: 'Bookings',
            Item: {
                bookingId,
                ...booking,
                qrCodeUrl: '' // Will be updated later
            }
        }).promise();
        
        // Update showtime available seats
        await dynamodb.update({
            TableName: 'Showtimes',
            Key: { showtimeId: booking.showtimeId },
            UpdateExpression: 'SET availableSeats = availableSeats - :count',
            ExpressionAttributeValues: {
                ':count': booking.seatCount
            }
        }).promise();
        
        // Log to RDS
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME
        });
        
        await connection.execute(
            'INSERT INTO activity_logs (userId, action, details, timestamp) VALUES (?, ?, ?, ?)',
            [
                booking.userId,
                'BOOKING_CREATED',
                `User ${booking.userId} booked ${booking.seatCount} seat(s) for ${booking.movieTitle}`,
                new Date(booking.timestamp)
            ]
        );
        
        await connection.end();
        
        // Return success
        return {
            statusCode: 201,
            headers: {
                'Access-Control-Allow-Origin': '*',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                success: true,
                bookingId,
                message: 'Booking created successfully'
            })
        };
        
    } catch (error) {
        console.error('Error creating booking:', error);
        return {
            statusCode: 500,
            headers: {
                'Access-Control-Allow-Origin': '*',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                success: false,
                message: 'Failed to create booking',
                error: error.message
            })
        };
    }
};
```

---

## Security Considerations

1. **API Gateway**: Enable API key or AWS IAM authentication for production
2. **Database**: Use AWS Secrets Manager for database credentials
3. **S3**: Consider signed URLs instead of public-read ACL for QR codes
4. **Input Validation**: Validate all user inputs in Lambda functions
5. **Rate Limiting**: Configure API Gateway throttling to prevent abuse

---

## Cost Estimation (Monthly - Free Tier)

| Service        | Free Tier                | Expected Usage | Cost      |
|----------------|--------------------------|----------------|-----------|
| DynamoDB       | 25 GB storage            | ~1 GB          | $0        |
| RDS MySQL      | 750 hours, 20 GB         | 24/7 uptime    | $0        |
| S3             | 5 GB storage, 20K GET    | ~2 GB          | $0        |
| Lambda         | 1M requests, 400K GB-sec | ~10K requests  | $0        |
| API Gateway    | 1M requests              | ~10K requests  | $0        |
| **Total**      |                          |                | **$0/mo** |

After free tier expires: ~$15-30/month depending on usage.

---

## Support & Questions

For questions about the frontend implementation or API contract, contact:
- **Frontend Developer**: [Your Name]
- **Documentation**: This file
- **Frontend File**: `shownet.html`

For AWS-specific issues, refer to:
- [AWS DynamoDB Documentation](https://docs.aws.amazon.com/dynamodb/)
- [AWS Lambda Documentation](https://docs.aws.amazon.com/lambda/)
- [AWS API Gateway Documentation](https://docs.aws.amazon.com/apigateway/)

---

**Document Version**: 1.0  
**Last Updated**: January 25, 2026  
**Status**: Ready for Backend Integration
