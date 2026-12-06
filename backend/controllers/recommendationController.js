const { getRecommendations } = require('../utils/recommendationEngine');
const careers = require('../data/careers.json');
const { isPlainObject, sanitizeStringArray } = require('../utils/validators');

exports.getRecommendationsForUser = async (req, res) => {
  try {
    if (!isPlainObject(req.body)) {
      return res.status(400).json({ message: 'Invalid request body' });
    }

    const { interests, strongSubjects, skills, personality, workStylePreference } = req.body;

    const interestsCheck = sanitizeStringArray(interests);
    const subjectsCheck = sanitizeStringArray(strongSubjects);
    const skillsCheck = sanitizeStringArray(skills);

    if (!interestsCheck.valid || !subjectsCheck.valid || !skillsCheck.valid) {
      return res.status(400).json({ message: 'Interests, strongSubjects, and skills must be arrays of strings' });
    }
    if (personality !== undefined && typeof personality !== 'string') {
      return res.status(400).json({ message: 'personality must be a string' });
    }
    if (workStylePreference !== undefined && typeof workStylePreference !== 'string') {
      return res.status(400).json({ message: 'workStylePreference must be a string' });
    }

    const recommendations = getRecommendations({
      interests: interestsCheck.value || [],
      strongSubjects: subjectsCheck.value || [],
      skills: skillsCheck.value || [],
      personality: personality ? personality.trim() : '',
      workStylePreference: workStylePreference ? workStylePreference.trim() : '',
    });

    res.json({ recommendations });
  } catch (err) {
    res.status(500).json({ message: 'Unable to load recommendations. Please try again.' });
  }
};

exports.getCareerDetails = async (req, res) => {
  try {
    let decodedTitle;
    try {
      decodedTitle = decodeURIComponent(req.params.careerTitle);
    } catch {
      return res.status(400).json({ message: 'Invalid career title' });
    }
    
    // Find career by title (case-insensitive)
    const career = careers.find(c => 
      c.title.toLowerCase() === decodedTitle.toLowerCase()
    );

    if (!career) {
      return res.status(404).json({ message: 'Career not found' });
    }

    res.json(career);
  } catch (err) {
    res.status(500).json({ message: 'Unable to load career details. Please try again.' });
  }
};
