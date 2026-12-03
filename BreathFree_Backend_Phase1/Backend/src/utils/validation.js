const { z } = require('zod');

const sexEnum = z.enum(['male', 'female', 'prefer_not_to_say']);
const smokingEnum = z.enum(['every_day', 'some_days', 'not_current', 'unknown']);

const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(160),
  password: z.string().min(8).max(128),
});

const loginSchema = z.object({
  email: z.string().trim().email().max(160),
  password: z.string().min(1).max(128),
});

const profileSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  phone: z.string().trim().max(30).optional().nullable(),
  dateOfBirth: z.coerce.date().optional().nullable(),
  sex: sexEnum.optional().nullable(),
});

const optionalNumber = (min, max) => z.number().finite().min(min).max(max).optional().nullable();

const assessmentSchema = z.object({
  age: z.number().finite().min(18).max(120),
  sex: sexEnum,
  heightCm: z.number().finite().min(100).max(230),
  weightKg: z.number().finite().min(25).max(250),
  bmi: z.number().finite().min(5).max(100),

  smokingStatus: smokingEnum,
  cigarettesPerDay: optionalNumber(0, 100),
  smokingStartAge: optionalNumber(5, 120),
  smokingDurationYears: optionalNumber(0, 120),
  previousQuitAttempts: optionalNumber(0, 100),
  motivationLevel: optionalNumber(1, 10),

  heartRate: z.number().finite().min(40).max(200),
  bloodPressureSystolic: z.number().finite().min(70).max(250),
  bloodPressureDiastolic: z.number().finite().min(40).max(150),

  fev1Ml: optionalNumber(0, 20000),
  fvcMl: optionalNumber(0, 25000),
  fev1Fvc: optionalNumber(0, 2),
  pefMlS: optionalNumber(0, 30000),
  totalCholesterol: optionalNumber(50, 500),
  spo2: optionalNumber(50, 100),
  deviceReadingSource: z.enum(['ESP32', 'manual']).optional(),
  notes: z.string().max(2000).optional().nullable(),
});

module.exports = { registerSchema, loginSchema, profileSchema, assessmentSchema };
