const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const {
  isPlainObject,
  normalizeEmail,
  isValidEmail,
  parseOptionalBoundedNumber,
  sanitizeStringArray
} = require('../utils/validators');

exports.register = async (req, res) => {
  try {
    if (!isPlainObject(req.body)) {
      return res.status(400).json({ message: 'Invalid request body' });
    }

    const { name, email, password, grade, educationLevel, state, familyIncome, academicPercentage, category, disabilityPercentage, courses } = req.body;

    if (typeof name !== 'string' || typeof email !== 'string' || typeof password !== 'string') {
      return res.status(400).json({ message: 'Name, email and password are required' });
    }

    const trimmedName = name.trim();
    const normalizedEmail = normalizeEmail(email);

    if (!trimmedName || !normalizedEmail || !password) {
      return res.status(400).json({ message: 'Name, email and password are required' });
    }

    if (trimmedName.length > 100) {
      return res.status(400).json({ message: 'Name must be 100 characters or fewer' });
    }

    // Email validation
    if (!isValidEmail(normalizedEmail)) {
      return res.status(400).json({ message: 'Please provide a valid email address' });
    }

    // Password strength validation
    if (password.length < 8 || password.length > 128) {
      return res.status(400).json({ message: 'Password must be between 8 and 128 characters long' });
    }
    if (!/[a-zA-Z]/.test(password)) {
      return res.status(400).json({ message: 'Password must contain at least one letter' });
    }
    if (!/[0-9]/.test(password)) {
      return res.status(400).json({ message: 'Password must contain at least one number' });
    }

    const incomeCheck = parseOptionalBoundedNumber(familyIncome, { min: 0, max: 10000 });
    if (!incomeCheck.valid) {
      return res.status(400).json({ message: 'Invalid family income value' });
    }
    const academicCheck = parseOptionalBoundedNumber(academicPercentage, { min: 0, max: 100 });
    if (!academicCheck.valid) {
      return res.status(400).json({ message: 'Academic percentage must be between 0 and 100' });
    }
    const disabilityCheck = parseOptionalBoundedNumber(disabilityPercentage, { min: 0, max: 100 });
    if (!disabilityCheck.valid) {
      return res.status(400).json({ message: 'Disability percentage must be between 0 and 100' });
    }
    const coursesCheck = sanitizeStringArray(courses);
    if (!coursesCheck.valid) {
      return res.status(400).json({ message: 'Courses must be an array of strings' });
    }

    // Case-insensitive duplicate email check
    const existing = User.findAll().find(
      u => typeof u.email === 'string' && normalizeEmail(u.email) === normalizedEmail
    );
    if (existing) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({
      name: trimmedName,
      email: normalizedEmail,
      password: hashedPassword,
      grade: typeof grade === 'string' ? grade.trim().slice(0, 100) : grade,
      educationLevel: typeof educationLevel === 'string' ? educationLevel.trim().slice(0, 100) : educationLevel,
      state: typeof state === 'string' ? state.trim().slice(0, 100) : state,
      familyIncome: incomeCheck.value,
      academicPercentage: academicCheck.value,
      category: typeof category === 'string' ? category.trim().slice(0, 100) : category,
      disabilityPercentage: disabilityCheck.value,
      courses: coursesCheck.value || []
    });

    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '7d' });

    res.status(201).json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        grade: user.grade,
        educationLevel: user.educationLevel,
        state: user.state,
        familyIncome: user.familyIncome,
        academicPercentage: user.academicPercentage,
        category: user.category,
        disabilityPercentage: user.disabilityPercentage,
        courses: user.courses
      },
    });
  } catch (err) {
    res.status(500).json({ message: 'Unable to create account. Please try again.' });
  }
};

exports.login = async (req, res) => {
  try {
    if (!isPlainObject(req.body)) {
      return res.status(400).json({ message: 'Invalid request body' });
    }

    const { email, password } = req.body;

    if (typeof email !== 'string' || typeof password !== 'string') {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const normalizedEmail = normalizeEmail(email);
    if (!normalizedEmail || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = User.findAll().find(
      u => typeof u.email === 'string' && normalizeEmail(u.email) === normalizedEmail
    );
    if (!user) {
      return res.status(400).json({ message: 'Unable to log in. Please check your email and password.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Unable to log in. Please check your email and password.' });
    }

    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '7d' });

    res.json({
      token,
      user: { id: user.id, name: user.name, email: user.email, grade: user.grade },
    });
  } catch (err) {
    res.status(500).json({ message: 'Unable to log in. Please try again later.' });
  }
};

exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    // Remove password from response
    const { password, ...userWithoutPassword } = user;
    res.json(userWithoutPassword);
  } catch (err) {
    res.status(500).json({ message: 'Unable to load profile. Please try again.' });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    if (!isPlainObject(req.body)) {
      return res.status(400).json({ message: 'Invalid request body' });
    }

    const { educationLevel, state, familyIncome, academicPercentage, category, disabilityPercentage, courses } = req.body;

    const incomeCheck = parseOptionalBoundedNumber(familyIncome, { min: 0, max: 10000 });
    if (!incomeCheck.valid) {
      return res.status(400).json({ message: 'Invalid family income value' });
    }
    const academicCheck = parseOptionalBoundedNumber(academicPercentage, { min: 0, max: 100 });
    if (!academicCheck.valid) {
      return res.status(400).json({ message: 'Academic percentage must be between 0 and 100' });
    }
    const disabilityCheck = parseOptionalBoundedNumber(disabilityPercentage, { min: 0, max: 100 });
    if (!disabilityCheck.valid) {
      return res.status(400).json({ message: 'Disability percentage must be between 0 and 100' });
    }
    const coursesCheck = sanitizeStringArray(courses);
    if (!coursesCheck.valid) {
      return res.status(400).json({ message: 'Courses must be an array of strings' });
    }

    const updates = {};
    if (educationLevel !== undefined) {
      if (typeof educationLevel !== 'string') return res.status(400).json({ message: 'Invalid education level' });
      updates.educationLevel = educationLevel.trim().slice(0, 100);
    }
    if (state !== undefined) {
      if (typeof state !== 'string') return res.status(400).json({ message: 'Invalid state' });
      updates.state = state.trim().slice(0, 100);
    }
    if (familyIncome !== undefined) updates.familyIncome = incomeCheck.value;
    if (academicPercentage !== undefined) updates.academicPercentage = academicCheck.value;
    if (category !== undefined) {
      if (typeof category !== 'string') return res.status(400).json({ message: 'Invalid category' });
      updates.category = category.trim().slice(0, 100);
    }
    if (disabilityPercentage !== undefined) updates.disabilityPercentage = disabilityCheck.value;
    if (courses !== undefined) updates.courses = coursesCheck.value;

    const user = await User.updateById(req.user.id, updates);
    if (!user) return res.status(404).json({ message: 'User not found' });

    // Remove password from response
    const { password, ...userWithoutPassword } = user;
    res.json({
      message: 'Profile updated successfully',
      user: userWithoutPassword
    });
  } catch (err) {
    res.status(500).json({ message: 'Unable to update profile. Please try again.' });
  }
};
