import uploadOnCloudinary from "../config/cloudinary.js";
import User from "../models/user.model.js";

export const getcurrentuser = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({
      message: `User controller error: ${error.message}`,
    });
  }
};

export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({
      _id: { $ne: req.user._id },
    }).select("-password");

    res.status(200).json({
      users,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const editProfile = async (req, res) => {
  try {
    const { name, username, email } = req.body;

    const existingUsername = await User.findOne({
      username,
      _id: { $ne: req.user._id },
    });

    if (existingUsername) {
      return res.status(400).json({
        message: "Username already taken",
      });
    }

    const existingEmail = await User.findOne({
      email,
      _id: { $ne: req.user._id },
    });

    if (existingEmail) {
      return res.status(400).json({
        message: "Email already in use",
      });
    }

    let imageUrl;

    if (req.file) {
      imageUrl = await uploadOnCloudinary(req.file.path);
    }

    const updateData = {
      name,
      username,
      email,
    };

    if (imageUrl) {
      updateData.image = imageUrl;
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      updateData,
      {
        new: true,
      }
    ).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({
      message: `Profile update error: ${error.message}`,
    });
  }
};