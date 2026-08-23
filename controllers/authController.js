import User from "../models/User.js";
import generateToken from "../utils/generateToken.js";
import bcrypt from "bcryptjs";

/*
========================================
Register User
POST /api/auth/register
========================================
*/

export const register = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      phone,
      gender,
      dateOfBirth,
      address,
      cnic,
    } = req.body;

    // Validation
    if (!name || !email || !password || !phone) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required fields",
      });
    }

    // Check Existing User
    const userExists = await User.findOne({ email });

    if (userExists) {
      return res.status(400).json({
        success: false,
        message: "Email already exists",
      });
    }

    // Create User
    const user = await User.create({
      name,
      email,
      password,
      phone,
      gender,
      dateOfBirth,
      address,
      cnic,
    });

   const token = generateToken(user._id, user.role);

res.cookie("token", token, {
  httpOnly: true,
  secure: false,
  sameSite: "lax",
  maxAge: 7 * 24 * 60 * 60 * 1000,
});
    res.status(201).json({
      success: true,
      message: "Registration Successful",
      token,
      user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/*
========================================
Login User

POST /api/auth/login
========================================
*/

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and Password are required",
      });
    }

    const user = await User.findOne({ email }).select("+password");

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Invalid Email or Password",
      });
    }

    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Invalid Email or Password",
      });
    }

    user.lastLogin = new Date();
    await user.save();

   const token = generateToken(user._id, user.role);

res.cookie("token", token, {
  httpOnly: true,
  secure: false,      // Production میں true
  sameSite: "lax",
  maxAge: 7 * 24 * 60 * 60 * 1000,
});

user.password = undefined;

res.status(200).json({
  success: true,
  message: "Login Successful",
  user,
});
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/*
========================================
Logout
POST /api/auth/logout
========================================
*/

export const logout = async(req,res)=>{

    res.clearCookie("token");

    res.status(200).json({
        success:true,
        message:"Logout Successful"
    })

}

/*
========================================
Get Profile
GET /api/auth/profile
========================================
*/

export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate("department")
      .select("-password");

    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/*
========================================
Update Profile
PUT /api/auth/profile
========================================
*/

export const updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User Not Found",
      });
    }

    user.name = req.body.name || user.name;
    user.phone = req.body.phone || user.phone;
    user.gender = req.body.gender || user.gender;
    user.address = req.body.address || user.address;
    user.dateOfBirth = req.body.dateOfBirth || user.dateOfBirth;
    user.profileImage = req.body.profileImage || user.profileImage;
    user.emergencyContact =
      req.body.emergencyContact || user.emergencyContact;

    const updatedUser = await user.save();

    res.status(200).json({
      success: true,
      message: "Profile Updated Successfully",
      user: updatedUser,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/*
========================================
Change Password
PUT /api/auth/change-password
========================================
*/

/*
========================================
Change Password
PUT /api/auth/change-password
========================================
*/

export const changePassword = async (req, res) => {
  try {
    const {
      currentPassword,
      newPassword,
      confirmPassword,
    } = req.body;

    // Validation
    if (
      !currentPassword ||
      !newPassword ||
      !confirmPassword
    ) {
      return res.status(400).json({
        success: false,
        message: "Please fill all fields",
      });
    }

    // Confirm Password Check
    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Passwords do not match",
      });
    }

    // New Password Length
    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message:
          "Password must be at least 6 characters",
      });
    }

    // Get User With Password
    const user = await User.findById(req.user._id)
      .select("+password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Check Current Password
    const isMatch = await user.comparePassword(
      currentPassword
    );

    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Current Password is Incorrect",
      });
    }

    // Optional: Prevent Same Password
    const samePassword =
      await user.comparePassword(newPassword);

    if (samePassword) {
      return res.status(400).json({
        success: false,
        message:
          "New password cannot be the same as current password",
      });
    }

    // Save New Password
    user.password = newPassword;

    await user.save();

    res.status(200).json({
      success: true,
      message: "Password Changed Successfully",
    });

  } catch (error) {
    console.error("Change Password Error:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};



// export const changePassword = async (req, res) => {
//   try {
//     const { oldPassword, newPassword } = req.body;

//     const user = await User.findById(req.user._id).select("+password");

//     const isMatch = await user.comparePassword(oldPassword);

//     if (!isMatch) {
//       return res.status(400).json({
//         success: false,
//         message: "Old Password is Incorrect",
//       });
//     }

//     user.password = newPassword;

//     await user.save();

//     res.status(200).json({
//       success: true,
//       message: "Password Changed Successfully",
//     });
//   } catch (error) {
//     res.status(500).json({
//       success: false,
//       message: error.message,
//     });
//   }
// };