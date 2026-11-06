const dotenv = require('dotenv');
dotenv.config();
const path = require('path');
const express = require('express');
const fileUpload = require('express-fileupload');
const mongoose = require('mongoose');
const cors = require('cors');
const bodyParser = require('body-parser');
const cookieParser = require('cookie-parser');
const errorHandler = require('./middleware/errorMiddleware');
const mongoSanitize = require('express-mongo-sanitize');
const helmet = require('helmet');
const xss = require('xss-clean');
// const rateLimit = require('express-rate-limit');
const hpp = require('hpp');
const { connectDB } = require('./config/db');
const userRoute = require('./routes/userRoute');
const branchOfServiceRoute = require('./routes/branchOfServiceRoute');
const memberRoute = require('./routes/memberRoute');
const rankRoute = require('./routes/rankRoute');
const colors = require('colors');

// Load env vars
dotenv.config({ path: './config/config.env' });

const PORT = process.env.PORT || 5000;

// Connect to database
connectDB();

const app = express();

// For CommonJS (require)
const dns = require('node:dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);

// Middlewares
app.use(express.json());
app.use(fileUpload());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(bodyParser.json());

// Enable CORS middleware
app.use(
  cors({
    origin: [`${process.env.BACKEND_URL}`, `${process.env.FRONTEND_URL}`],
    credentials: true
  })
);

const server = app.listen(
  PORT,
  console.log(
    `Server running in ${process.env.NODE_ENV} mode on port ${PORT}`.yellow.bold
  )
);

// Add the parent origin to the frame-ancestors directive
app.use(
  helmet.contentSecurityPolicy({
    directives: {
      "frame-ancestors": ["'self'", `${process.env.BACKEND_URL}`, `${process.env.FRONTEND_URL}`],
    },
  })
);

app.use(express.static('public'));
app.use('/uploads', express.static('uploads'));
app.use('/files', express.static('files'));
app.use('/filesCourse', express.static('filesCourse'));

// Sanitize data
app.use(mongoSanitize());

// set security headers
app.use(helmet());

// Prevent XSS attacks, make sure this comes before any routes
app.use(xss());

// // Rate limiting middleware
// const limiter = rateLimit({
//   windowMs: 10 * 60 * 1000, // 10 minutes
//   max: 100, // limit each IP to 100 requests per windowMs
// });

// app.use(limiter);

// Prevent HTTP Parameter Pollution
app.use(hpp());

// Routes
app.use('/api/users', userRoute);
app.use('/api/branchOfService', branchOfServiceRoute);
app.use('/api/members', memberRoute);
app.use('/api/ranks', rankRoute);

app.get('/', (req, res) => {
  res.send('Home Page');
});

app.get('/api/uploadfiles', async (req, res) => {
  res.send('Success!!!');
});

app.post('/upload', (req, res) => {
  // We'll handle the image upload here
});

// error handler
app.use(errorHandler);
