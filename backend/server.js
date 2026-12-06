require('dotenv').config();
const aisheRoutes = require('./routes/aishe');
const db = require('./config/db');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { apiLimiter } = require('./middleware/rateLimiter');

// Security: Validate critical environment variables
const INSECURE_JWT_PLACEHOLDERS = [
  'your-development-secret',
  'your-existing-jwt-secret',
  'GENERATE_A_STRONG_RANDOM_SECRET_HERE',
  'your_jwt_secret_here'
];

if (!process.env.JWT_SECRET) {
  console.error('ERROR: JWT_SECRET environment variable is not set');
  console.error('Please set JWT_SECRET in your .env file with a strong, random value');
  process.exit(1);
}

if (
  INSECURE_JWT_PLACEHOLDERS.includes(process.env.JWT_SECRET.trim()) ||
  process.env.JWT_SECRET.trim().length < 32
) {
  console.error('ERROR: JWT_SECRET is set to a placeholder or weak value (minimum 32 characters required)');
  console.error('Please replace JWT_SECRET with a strong, random value in your .env file');
  console.error('You can generate a secure secret using: node -e "console.log(require(\'crypto\').randomBytes(32).toString(\'hex\'))"');
  process.exit(1);
}

const authRoutes = require('./routes/auth');
const assessmentRoutes = require('./routes/assessment');
const recommendationRoutes = require('./routes/recommendation');
const roadmapRoutes = require('./routes/roadmap');
const skillGapRoutes = require('./routes/skillGap');
const schoolRoutes = require('./routes/school');
const govtResidentialSchoolRoutes = require('./routes/govtResidentialSchool');
const collegeRoutes = require('./routes/college');
const courseRoutes = require('./routes/course');
const entranceExamRoutes = require('./routes/entranceExam');
const scholarshipRoutes = require('./routes/scholarship');
const resumeRoutes = require('./routes/resume');
const opportunityRoutes = require('./routes/opportunity');

// Seed data
const { seedGovtResidentialSchools } = require('./data/govtResidentialSchoolSeeder');
const { seedColleges } = require('./data/collegeSeeder');
const { seedScholarships } = require('./data/scholarshipSeeder');

const app = express();

// Security headers
app.use(helmet());

// Restrict CORS to allowed frontend origins
const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:3000,http://127.0.0.1:3000')
  .split(',')
  .map(origin => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no Origin header (e.g., curl, server-to-server, local tests)
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    const corsError = new Error('Not allowed by CORS');
    corsError.status = 403;
    return callback(corsError);
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json({ limit: '1mb' }));
app.use('/api', apiLimiter);
app.use('/api/aishe', aisheRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/assessment', assessmentRoutes);
app.use('/api/recommendation', recommendationRoutes);
app.use('/api/roadmap', roadmapRoutes);
app.use('/api/skillgap', skillGapRoutes);
app.use('/api/school', schoolRoutes);
app.use('/api/govt-residential-school', govtResidentialSchoolRoutes);
app.use('/api/college', collegeRoutes);
app.use('/api/course', courseRoutes);
app.use('/api/entrance-exam', entranceExamRoutes);
app.use('/api/scholarship', scholarshipRoutes);
app.use('/api/resume', resumeRoutes);
app.use('/api/opportunity', opportunityRoutes);

app.get('/', (req, res) => {
  res.json({ message: 'Career & Education Advisor API is running' });
});

// Basic error handler
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid JSON payload' });
  }
  if (err.status === 403) {
    return res.status(403).json({ message: err.message });
  }
  console.error(err.stack);
  res.status(500).json({ message: 'Server error. Please try again later.' });
});

// Seed government residential schools data
seedGovtResidentialSchools();

// Seed colleges data
seedColleges();

// Seed scholarships data
seedScholarships();


const PORT = process.env.PORT || 5000;

// Test MySQL connection (optional - allow server to start even if MySQL fails)
db.getConnection()
  .then(connection => {
    console.log('MySQL connected successfully');
    connection.release();
  })
  .catch(error => {
    console.warn('MySQL connection failed (optional for govt-residential-school features):', error.message);
  })
  .finally(() => {
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  });
