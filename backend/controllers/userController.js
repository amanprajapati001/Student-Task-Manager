import User from '../models/User.js';

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
export const getUserProfile = async (req, res) => {
  res.status(200).json({
    user: {
      _id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      createdAt: req.user.createdAt,
    },
  });
};

// @desc    Update user profile or change password
// @route   PUT /api/users/profile
// @access  Private
export const updateUserProfile = async (req, res, next) => {
  try {
    const { name, email, currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select('+password');

    if (!user) {
      res.status(404);
      return next(new Error('User not found'));
    }

    if (name !== undefined && name.trim()) {
      user.name = name.trim();
    }

    if (email !== undefined && email.trim()) {
      const normalizedEmail = email.toLowerCase().trim();
      if (normalizedEmail !== user.email) {
        const existing = await User.findOne({ email: normalizedEmail });
        if (existing) {
          res.status(409);
          return next(new Error('Email address is already in use by another account'));
        }
        user.email = normalizedEmail;
      }
    }

    if (newPassword) {
      if (!currentPassword) {
        res.status(400);
        return next(new Error('Current password is required to set a new password'));
      }
      const isMatch = await user.matchPassword(currentPassword);
      if (!isMatch) {
        res.status(401);
        return next(new Error('Current password is incorrect'));
      }
      user.password = newPassword;
    }

    const updatedUser = await user.save();
    res.status(200).json({
      message: newPassword ? 'Password updated successfully' : 'Profile updated successfully',
      user: {
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        createdAt: updatedUser.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};
