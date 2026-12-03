const mongoose = require('mongoose');

const assessmentSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    timestamp: { type: Date, default: Date.now, index: true },
    isBaseline: { type: Boolean, required: true },

    age: { type: Number, min: 18, max: 120, required: true },
    sex: { type: String, enum: ['male', 'female', 'prefer_not_to_say'], required: true },
    heightCm: { type: Number, min: 100, max: 230, required: true },
    weightKg: { type: Number, min: 25, max: 250, required: true },
    bmi: { type: Number, min: 5, max: 100, required: true },

    smokingStatus: { type: String, enum: ['every_day', 'some_days', 'not_current', 'unknown'], required: true },
    cigarettesPerDay: { type: Number, min: 0, max: 100 },
    smokingStartAge: { type: Number, min: 5, max: 120 },
    smokingDurationYears: { type: Number, min: 0, max: 120 },
    previousQuitAttempts: { type: Number, min: 0, max: 100 },
    motivationLevel: { type: Number, min: 1, max: 10 },

    heartRate: { type: Number, min: 40, max: 200, required: true },
    bloodPressureSystolic: { type: Number, min: 70, max: 250, required: true },
    bloodPressureDiastolic: { type: Number, min: 40, max: 150, required: true },

    fev1Ml: { type: Number, min: 0 },
    fvcMl: { type: Number, min: 0 },
    fev1Fvc: { type: Number, min: 0, max: 2 },
    pefMlS: { type: Number, min: 0 },

    totalCholesterol: { type: Number, min: 50, max: 500 },
    spo2: { type: Number, min: 50, max: 100 },
    deviceReadingSource: { type: String, enum: ['ESP32', 'manual'] },
    notes: { type: String, maxlength: 2000 },

    healthImpactScore: { type: Number, min: 0, max: 100, default: null },
    healthImpactCategory: { type: String, enum: ['Low Impact', 'Mild Impact', 'Moderate Impact', 'High Impact', 'Very High Impact'], default: null },
    healthScoreSource: { type: String, enum: ['ml', 'pending'], default: 'pending' },
    mlModelVersion: { type: String, default: null },
  },
  { timestamps: true, versionKey: false }
);

assessmentSchema.index({ userId: 1, timestamp: -1 });
assessmentSchema.index({ userId: 1, isBaseline: 1 });

module.exports = mongoose.model('Assessment', assessmentSchema);
