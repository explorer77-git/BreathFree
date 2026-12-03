const User = require('../models/User');
const { profileSchema } = require('../utils/validation');

async function getProfile(req, res) {
  return res.json({
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      dateJoined: req.user.dateJoined,
      profile: req.user.profile || {},
    },
  });
}

async function updateProfile(req, res) {
  const data = profileSchema.parse(req.body);
  const updates = {};
  if (data.name !== undefined) updates.name = data.name;
  if (data.phone !== undefined) updates['profile.phone'] = data.phone;
  if (data.dateOfBirth !== undefined) updates['profile.dateOfBirth'] = data.dateOfBirth;
  if (data.sex !== undefined) updates['profile.sex'] = data.sex;

  const user = await User.findByIdAndUpdate(req.user._id, { $set: updates }, { new: true, runValidators: true });
  return res.json({
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      dateJoined: user.dateJoined,
      profile: user.profile || {},
    },
  });
}

module.exports = { getProfile, updateProfile };
