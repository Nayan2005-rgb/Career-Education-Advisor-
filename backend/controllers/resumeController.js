const Resume = require('../models/Resume');
const User = require('../models/User');
const { isPlainObject, isSafeHttpUrl } = require('../utils/validators');

const VALID_TEMPLATES = ['classic', 'modern', 'technical'];

function validateResumePayload(body, { isCreate = false } = {}) {
  if (!isPlainObject(body)) return 'Invalid request body';

  const {
    name,
    template,
    personalInfo,
    summary,
    education,
    technicalSkills,
    softSkills,
    projects,
    experience,
    certifications,
    achievements,
    courses,
    socialLinks
  } = body;

  if (isCreate && (typeof name !== 'string' || !name.trim())) {
    return 'Resume name is required';
  }
  if (name !== undefined && (typeof name !== 'string' || !name.trim() || name.trim().length > 120)) {
    return 'Resume name must be a non-empty string up to 120 characters';
  }
  if (isCreate && !template) {
    return 'Template selection is required';
  }
  if (template !== undefined && !VALID_TEMPLATES.includes(template)) {
    return 'Invalid template selection';
  }
  if (summary !== undefined && typeof summary !== 'string') {
    return 'Summary must be a string';
  }
  if (personalInfo !== undefined && !isPlainObject(personalInfo)) {
    return 'personalInfo must be an object';
  }
  if (socialLinks !== undefined) {
    if (!isPlainObject(socialLinks)) return 'socialLinks must be an object';
    for (const key of ['github', 'linkedin', 'portfolio']) {
      if (socialLinks[key] !== undefined && !isSafeHttpUrl(socialLinks[key])) {
        return `Invalid URL for socialLinks.${key}`;
      }
    }
  }
  const arrayFields = { education, technicalSkills, softSkills, projects, experience, certifications, achievements, courses };
  for (const [fieldName, val] of Object.entries(arrayFields)) {
    if (val !== undefined && !Array.isArray(val)) {
      return `${fieldName} must be an array`;
    }
  }
  if (Array.isArray(projects)) {
    for (const proj of projects) {
      if (proj && proj.link !== undefined && !isSafeHttpUrl(proj.link)) {
        return 'Invalid URL in project link';
      }
    }
  }
  if (Array.isArray(certifications)) {
    for (const cert of certifications) {
      if (cert && cert.link !== undefined && !isSafeHttpUrl(cert.link)) {
        return 'Invalid URL in certification link';
      }
    }
  }
  return null;
}

/**
 * Create a new resume
 */
exports.createResume = async (req, res) => {
  try {
    const userId = req.user.id;
    const validationError = validateResumePayload(req.body, { isCreate: true });
    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const {
      name,
      template,
      personalInfo,
      summary,
      education,
      technicalSkills,
      softSkills,
      projects,
      experience,
      certifications,
      achievements,
      courses,
      socialLinks
    } = req.body;

    const resume = await Resume.create({
      userId,
      name: name.trim(),
      template,
      personalInfo: personalInfo || {},
      summary: summary || '',
      education: education || [],
      technicalSkills: technicalSkills || [],
      softSkills: softSkills || [],
      projects: projects || [],
      experience: experience || [],
      certifications: certifications || [],
      achievements: achievements || [],
      courses: courses || [],
      socialLinks: socialLinks || {}
    });

    res.status(201).json({
      message: 'Resume created successfully',
      resume
    });
  } catch (err) {
    console.error('Error creating resume:', err);
    res.status(500).json({ message: 'Unable to create resume. Please try again.' });
  }
};

/**
 * Get all resumes for the current user
 */
exports.getUserResumes = async (req, res) => {
  try {
    const userId = req.user.id;
    const resumes = Resume.findByUserId(userId);

    res.json({
      resumes,
      count: resumes.length
    });
  } catch (err) {
    console.error('Error getting user resumes:', err);
    res.status(500).json({ message: 'Unable to load resumes. Please try again.' });
  }
};

/**
 * Get a specific resume by ID
 */
exports.getResumeById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const resume = Resume.findById(id);

    if (!resume) {
      return res.status(404).json({ message: 'Resume not found' });
    }

    // Verify ownership
    if (resume.userId !== userId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(resume);
  } catch (err) {
    console.error('Error getting resume:', err);
    res.status(500).json({ message: 'Unable to load resume. Please try again.' });
  }
};

/**
 * Update a resume
 */
exports.updateResume = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const resume = Resume.findById(id);

    if (!resume) {
      return res.status(404).json({ message: 'Resume not found' });
    }

    // Verify ownership
    if (resume.userId !== userId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const validationError = validateResumePayload(req.body, { isCreate: false });
    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const {
      name,
      template,
      personalInfo,
      summary,
      education,
      technicalSkills,
      softSkills,
      projects,
      experience,
      certifications,
      achievements,
      courses,
      socialLinks
    } = req.body;

    const updates = {};
    if (name !== undefined) updates.name = name.trim();
    if (template !== undefined) updates.template = template;
    if (personalInfo !== undefined) updates.personalInfo = personalInfo;
    if (summary !== undefined) updates.summary = summary;
    if (education !== undefined) updates.education = education;
    if (technicalSkills !== undefined) updates.technicalSkills = technicalSkills;
    if (softSkills !== undefined) updates.softSkills = softSkills;
    if (projects !== undefined) updates.projects = projects;
    if (experience !== undefined) updates.experience = experience;
    if (certifications !== undefined) updates.certifications = certifications;
    if (achievements !== undefined) updates.achievements = achievements;
    if (courses !== undefined) updates.courses = courses;
    if (socialLinks !== undefined) updates.socialLinks = socialLinks;

    const updatedResume = await Resume.updateById(id, updates);

    res.json({
      message: 'Resume updated successfully',
      resume: updatedResume
    });
  } catch (err) {
    console.error('Error updating resume:', err);
    res.status(500).json({ message: 'Unable to update resume. Please try again.' });
  }
};

/**
 * Delete a resume
 */
exports.deleteResume = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const resume = Resume.findById(id);

    if (!resume) {
      return res.status(404).json({ message: 'Resume not found' });
    }

    // Verify ownership
    if (resume.userId !== userId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const deleted = await Resume.deleteById(id);

    if (!deleted) {
      return res.status(404).json({ message: 'Resume not found' });
    }

    res.json({
      message: 'Resume deleted successfully'
    });
  } catch (err) {
    console.error('Error deleting resume:', err);
    res.status(500).json({ message: 'Unable to delete resume. Please try again.' });
  }
};

/**
 * Get user profile data for resume integration
 */
exports.getUserProfileData = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Remove sensitive data
    const { password, ...userWithoutPassword } = user;

    res.json(userWithoutPassword);
  } catch (err) {
    console.error('Error getting user profile data:', err);
    res.status(500).json({ message: 'Unable to load profile data. Please try again.' });
  }
};
