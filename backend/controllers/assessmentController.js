const Assessment = require('../models/Assessment');
const { isPlainObject, sanitizeStringArray, sanitizeSkillScores } = require('../utils/validators');

exports.submitAssessment = async (req, res) => {
  try {
    if (!isPlainObject(req.body)) {
      return res.status(400).json({ message: 'Invalid request body' });
    }

    const { interests, strongSubjects, skills, personality, workStylePreference, skillScores } = req.body;

    const interestsCheck = sanitizeStringArray(interests);
    const subjectsCheck = sanitizeStringArray(strongSubjects);
    const skillsCheck = sanitizeStringArray(skills);
    const scoresCheck = sanitizeSkillScores(skillScores);

    if (!interestsCheck.valid || !subjectsCheck.valid || !skillsCheck.valid) {
      return res.status(400).json({ message: 'Interests, strongSubjects, and skills must be arrays of strings' });
    }
    if (!scoresCheck.valid) {
      return res.status(400).json({ message: 'skillScores must map skill names to numbers between 0 and 100' });
    }
    if (personality !== undefined && typeof personality !== 'string') {
      return res.status(400).json({ message: 'personality must be a string' });
    }
    if (workStylePreference !== undefined && typeof workStylePreference !== 'string') {
      return res.status(400).json({ message: 'workStylePreference must be a string' });
    }

    const assessment = await Assessment.create({
      user: req.user.id,
      interests: interestsCheck.value || [],
      strongSubjects: subjectsCheck.value || [],
      skills: skillsCheck.value || [],
      personality: personality ? personality.trim() : '',
      workStylePreference: workStylePreference ? workStylePreference.trim() : '',
      skillScores: scoresCheck.value
    });

    res.status(201).json(assessment);
  } catch (err) {
    res.status(500).json({ message: 'Unable to submit assessment. Please try again.' });
  }
};

exports.getHistory = async (req, res) => {
  try {
    const assessments = await Assessment.find({ user: req.user.id });
    // Sort by createdAt descending (newest first)
    assessments.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json(assessments);
  } catch (err) {
    res.status(500).json({ message: 'Unable to load assessment history. Please try again.' });
  }
};
