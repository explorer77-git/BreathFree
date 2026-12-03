
const router = require('express').Router();

// Temporary in-memory storage for the latest ESP32 reading.
// Data is cleared when the backend restarts.
let latestSensorReading = null;

// POST: Receive sensor data from the ESP32
router.post('/sensor-data', (req, res) => {
  const { heartRate, spo2 } = req.body;

  // Validate numeric values
  if (
    typeof heartRate !== 'number' ||
    typeof spo2 !== 'number' ||
    !Number.isFinite(heartRate) ||
    !Number.isFinite(spo2)
  ) {
    return res.status(400).json({
      success: false,
      message: 'Valid numeric heartRate and spo2 values are required.',
    });
  }

  // Basic test-range validation
  if (
    heartRate < 30 ||
    heartRate > 240 ||
    spo2 < 50 ||
    spo2 > 100
  ) {
    return res.status(400).json({
      success: false,
      message: 'Sensor values are outside the accepted test range.',
    });
  }

  latestSensorReading = {
    heartRate,
    spo2,
    receivedAt: new Date().toISOString(),
  };

  console.log('ESP32 sensor reading received:', latestSensorReading);

  return res.status(200).json({
    success: true,
    message: 'Sensor reading received successfully.',
    data: latestSensorReading,
  });
});

// GET: Send the latest sensor reading to the frontend
router.get('/latest', (req, res) => {
  return res.status(200).json({
    success: true,
    data: latestSensorReading,
  });
});

module.exports = router;
