const Roadmap = require('../models/Roadmap');
const { generateRoadmap } = require('../utils/roadmapGenerator');
const careers = require('../data/careers.json');
const { isPlainObject, sanitizeStringArray } = require('../utils/validators');

/**
 * Create or get a roadmap for a user and career
 */
exports.createOrGetRoadmap = async (req, res) => {
  try {
    if (!isPlainObject(req.body)) {
      return res.status(400).json({ message: 'Invalid request body' });
    }

    const { careerTitle, userProfile } = req.body;
    const userId = req.user.id;

    if (typeof careerTitle !== 'string' || !careerTitle.trim()) {
      return res.status(400).json({ message: 'Career title is required' });
    }
    const cleanTitle = careerTitle.trim();

    if (userProfile !== undefined && !isPlainObject(userProfile)) {
      return res.status(400).json({ message: 'userProfile must be an object' });
    }

    // Check if roadmap already exists for this user and career (case-insensitive)
    const userRoadmaps = Roadmap.find({ userId });
    const existingRoadmap = userRoadmaps.find(
      r => r.careerTitle && r.careerTitle.toLowerCase() === cleanTitle.toLowerCase()
    );

    if (existingRoadmap) {
      return res.json(existingRoadmap);
    }

    // Find career data
    const career = careers.find(c => 
      c.title.toLowerCase() === cleanTitle.toLowerCase()
    );

    if (!career) {
      return res.status(404).json({ message: 'Career not found' });
    }

    // Whitelist userProfile fields before passing to generator
    const safeProfile = userProfile || {};
    const interestsCheck = sanitizeStringArray(safeProfile.interests);
    const skillsCheck = sanitizeStringArray(safeProfile.skills);
    const subjectsCheck = sanitizeStringArray(safeProfile.strongSubjects);

    if (!interestsCheck.valid || !skillsCheck.valid || !subjectsCheck.valid) {
      return res.status(400).json({ message: 'userProfile arrays must contain strings' });
    }

    const userProfileWithId = {
      currentEducation: typeof safeProfile.currentEducation === 'string' ? safeProfile.currentEducation.trim() : 'Not specified',
      interests: interestsCheck.value || [],
      skills: skillsCheck.value || [],
      strongSubjects: subjectsCheck.value || [],
      userId
    };

    const newRoadmap = generateRoadmap(career, userProfileWithId);
    const savedRoadmap = Roadmap.create(newRoadmap);

    res.status(201).json(savedRoadmap);
  } catch (err) {
    console.error('Error creating roadmap:', err);
    res.status(500).json({ message: 'Unable to create roadmap. Please try again.' });
  }
};

/**
 * Get roadmap for a specific career
 */
exports.getRoadmap = async (req, res) => {
  try {
    let decodedTitle;
    try {
      decodedTitle = decodeURIComponent(req.params.careerTitle);
    } catch {
      return res.status(400).json({ message: 'Invalid career title' });
    }
    const userId = req.user.id;

    const roadmap = Roadmap.find({ userId }).find(
      r => r.careerTitle && r.careerTitle.toLowerCase() === decodedTitle.toLowerCase()
    );

    if (!roadmap) {
      return res.status(404).json({ message: 'Roadmap not found' });
    }

    res.json(roadmap);
  } catch (err) {
    console.error('Error getting roadmap:', err);
    res.status(500).json({ message: 'Unable to load roadmap. Please try again.' });
  }
};

/**
 * Get all roadmaps for a user
 */
exports.getUserRoadmaps = async (req, res) => {
  try {
    const userId = req.user.id;
    const roadmaps = Roadmap.find({ userId });
    
    // Sort by createdAt descending
    roadmaps.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    res.json(roadmaps);
  } catch (err) {
    console.error('Error getting user roadmaps:', err);
    res.status(500).json({ message: 'Unable to load roadmaps. Please try again.' });
  }
};

/**
 * Update roadmap step status
 */
exports.updateStepStatus = async (req, res) => {
  try {
    const { roadmapId, stepId } = req.params;
    const { status } = req.body;
    const userId = req.user.id;

    if (!status || !['pending', 'in_progress', 'completed'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status. Must be pending, in_progress, or completed' });
    }

    const roadmap = Roadmap.findById(roadmapId);

    if (!roadmap) {
      return res.status(404).json({ message: 'Roadmap not found' });
    }

    if (roadmap.userId !== userId) {
      return res.status(403).json({ message: 'Not authorized to update this roadmap' });
    }

    // Find and update the step
    const stepIndex = roadmap.steps.findIndex(step => step.id === stepId);
    if (stepIndex === -1) {
      return res.status(404).json({ message: 'Step not found' });
    }

    // Update step status (without wiping progress on other steps)
    roadmap.steps[stepIndex].status = status;

    // Update the roadmap
    const updatedRoadmap = Roadmap.updateById(roadmapId, {
      steps: roadmap.steps,
      updatedAt: new Date().toISOString()
    });

    res.json(updatedRoadmap);
  } catch (err) {
    console.error('Error updating step status:', err);
    res.status(500).json({ message: 'Unable to update step status. Please try again.' });
  }
};

/**
 * Delete a roadmap
 */
exports.deleteRoadmap = async (req, res) => {
  try {
    const { roadmapId } = req.params;
    const userId = req.user.id;

    const roadmap = Roadmap.findById(roadmapId);

    if (!roadmap) {
      return res.status(404).json({ message: 'Roadmap not found' });
    }

    if (roadmap.userId !== userId) {
      return res.status(403).json({ message: 'Not authorized to delete this roadmap' });
    }

    Roadmap.deleteById(roadmapId);
    res.json({ message: 'Roadmap deleted successfully' });
  } catch (err) {
    console.error('Error deleting roadmap:', err);
    res.status(500).json({ message: 'Unable to delete roadmap. Please try again.' });
  }
};
