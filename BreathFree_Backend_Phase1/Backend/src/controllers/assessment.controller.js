
const Assessment = require('../models/Assessment');
const { assessmentSchema } = require('../utils/validation');

const ML_API_URL = process.env.ML_API_URL || 'http://127.0.0.1:5001';
const ML_TIMEOUT_MS = 10000;

function validateAssessmentRelations(data) {
  if (data.bloodPressureDiastolic >= data.bloodPressureSystolic) {
    return 'Diastolic blood pressure must be lower than systolic blood pressure.';
  }

  if (data.fev1Ml != null && data.fvcMl != null) {
    if (data.fev1Ml > data.fvcMl) {
      return 'FEV1 cannot be greater than FVC.';
    }

    const calculated = data.fev1Ml / data.fvcMl;

    if (
      data.fev1Fvc != null &&
      Math.abs(calculated - data.fev1Fvc) > 0.02
    ) {
      return 'FEV1/FVC does not match FEV1 divided by FVC.';
    }
  }

  if (data.smokingStartAge != null && data.smokingStartAge > data.age) {
    return 'Smoking start age cannot be greater than current age.';
  }

  if (
    (data.smokingStatus === 'not_current' ||
      data.smokingStatus === 'unknown') &&
    data.cigarettesPerDay != null
  ) {
    return 'Cigarettes per day should be omitted when smoking status is not current or unknown.';
  }

  return null;
}

function toMlFeatures(data) {
  const smokingColumns = {
    'smoking_Current - every day': 0,
    'smoking_Current - some days': 0,
    'smoking_Not current': 0,
    smoking_Unknown: 0,
  };

  if (data.smokingStatus === 'every_day') {
    smokingColumns['smoking_Current - every day'] = 1;
  } else if (data.smokingStatus === 'some_days') {
    smokingColumns['smoking_Current - some days'] = 1;
  } else if (data.smokingStatus === 'not_current') {
    smokingColumns['smoking_Not current'] = 1;
  } else {
    smokingColumns.smoking_Unknown = 1;
  }

  // NHANES training data uses sex = 1 for male and 0 for female.
  // "Prefer not to say" has no equivalent training category, so do not
  // silently treat it as male or female.
  if (data.sex === 'prefer_not_to_say') {
    throw new Error(
      'The current ML model cannot process "Prefer not to say" for sex. Please select male or female, or update the model to support an unknown sex category.'
    );
  }

  return {
    age: data.age,
    sex: data.sex === 'male' ? 1 : 0,
    height_cm: data.heightCm,
    weight_kg: data.weightKg,
    bmi: data.bmi,
    pulse_bpm: data.heartRate,
    systolic_bp: data.bloodPressureSystolic,
    diastolic_bp: data.bloodPressureDiastolic,
    fev1_ml: data.fev1Ml ?? null,
    fvc_ml: data.fvcMl ?? null,
    FEV1_FVC: data.fev1Fvc ?? null,
    pef_ml_s: data.pefMlS ?? null,
    total_cholesterol_mg_dl: data.totalCholesterol ?? null,
    cigarettes_per_day: data.cigarettesPerDay ?? null,
    smoking_start_age: data.smokingStartAge ?? null,
    smoking_duration_years: data.smokingDurationYears ?? null,
    ...smokingColumns,
  };
}

function getImpactCategory(score) {
  if (score < 20) return 'Low Impact';
  if (score < 40) return 'Mild Impact';
  if (score < 60) return 'Moderate Impact';
  if (score < 80) return 'High Impact';
  return 'Very High Impact';
}

async function predictHealthImpact(data) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), ML_TIMEOUT_MS);

  try {
    const response = await fetch(`${ML_API_URL}/predict`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(toMlFeatures(data)),
      signal: controller.signal,
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(
        result.message || `ML service returned HTTP ${response.status}.`
      );
    }

    const score = Number(result.healthImpactScore);

    if (
      !Number.isFinite(score) ||
      score < 0 ||
      score > 100
    ) {
      throw new Error('ML service returned an invalid health impact score.');
    }

    const category = result.healthImpactCategory;
    const allowedCategories = [
      'Low Impact',
      'Mild Impact',
      'Moderate Impact',
      'High Impact',
      'Very High Impact',
    ];

    if (!allowedCategories.includes(category)) {
      throw new Error('ML service returned an invalid impact category.');
    }

    return {
      healthImpactScore: score,
      healthImpactCategory: category,
      healthScoreSource: 'ml',
      mlModelVersion: result.modelVersion || 'gradient_boosting_v1',
    };
  } finally {
    clearTimeout(timeout);
  }
}

async function createAssessment(req, res) {
  const data = assessmentSchema.parse(req.body);
  const relationError = validateAssessmentRelations(data);

  if (relationError) {
    return res.status(400).json({ message: relationError });
  }

  // Save the assessment first so that a temporary ML outage does not
  // destroy the user's submitted data.
  const count = await Assessment.countDocuments({ userId: req.user._id });

  const assessment = await Assessment.create({
    ...data,
    userId: req.user._id,
    isBaseline: count === 0,
    healthImpactScore: null,
    healthImpactCategory: null,
    healthScoreSource: 'pending',
    mlModelVersion: null,
  });

  try {
    const prediction = await predictHealthImpact(data);

    Object.assign(assessment, prediction);
    await assessment.save();
  } catch (error) {
    // Keep the saved assessment. The response explicitly reports that
    // prediction is pending if the ML service is unavailable or rejects
    // the supplied inputs.
    console.error('BreathFree ML prediction failed:', error.message);
  }

  return res.status(201).json({ assessment });
}

async function listAssessments(req, res) {
  const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 100);

  const assessments = await Assessment.find({ userId: req.user._id })
    .sort({ timestamp: -1 })
    .limit(limit);

  return res.json({ assessments });
}

async function latestAssessment(req, res) {
  const assessment = await Assessment.findOne({
    userId: req.user._id,
  }).sort({ timestamp: -1 });

  return res.json({ assessment: assessment || null });
}

async function baselineAssessment(req, res) {
  const assessment = await Assessment.findOne({
    userId: req.user._id,
    isBaseline: true,
  }).sort({ timestamp: 1 });

  return res.json({ assessment: assessment || null });
}

async function getAssessment(req, res) {
  const assessment = await Assessment.findOne({
    _id: req.params.id,
    userId: req.user._id,
  });

  if (!assessment) {
    return res.status(404).json({ message: 'Assessment not found.' });
  }

  return res.json({ assessment });
}

async function deleteAssessment(req, res) {
  const assessment = await Assessment.findOne({
    _id: req.params.id,
    userId: req.user._id,
  });

  if (!assessment) {
    return res.status(404).json({ message: 'Assessment not found.' });
  }

  if (assessment.isBaseline) {
    return res.status(400).json({
      message: 'Baseline assessment cannot be deleted.',
    });
  }

  await assessment.deleteOne();

  return res.json({ message: 'Assessment deleted.' });
}

module.exports = {
  createAssessment,
  listAssessments,
  latestAssessment,
  baselineAssessment,
  getAssessment,
  deleteAssessment,
};
