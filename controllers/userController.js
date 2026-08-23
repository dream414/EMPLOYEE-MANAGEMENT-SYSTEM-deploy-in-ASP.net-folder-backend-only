import User from "../models/User.js";
import mongoose from "mongoose";

// export const getAllUsers = async (req, res) => {
//   try {
//     const page = Number(req.query.page) || 1;
//     const limit = Number(req.query.limit) || 10;
//     const skip = (page - 1) * limit;

//     const search = req.query.search || "";
//     const role = req.query.role || "";
//     const status = req.query.status;

//     let filter = {};

//     if (search) {
//       filter.$or = [
//         { name: { $regex: search, $options: "i" } },
//         { email: { $regex: search, $options: "i" } },
//         { phone: { $regex: search, $options: "i" } },
//       ];
//     }

//     if (role) {
//       filter.role = role;
//     }

//     if (status !== undefined && status !== "") {
//       filter.isActive = status === "true";
//     }

//     // ==========================
//     // DEBUG LOGS
//     // ==========================

//     console.log("Database:", mongoose.connection.name);
//     console.log("Model:", User.modelName);
//     console.log("Collection:", User.collection.name);

//     const collections = await mongoose.connection.db
//       .listCollections()
//       .toArray();

//     console.log(
//       "Collections:",
//       collections.map((c) => c.name)
//     );

//     // Direct Mongo Query
//     const rawUsers = await mongoose.connection.db
//       .collection("users")
//       .find({})
//       .toArray();

//     console.log("Raw Users Count:", rawUsers.length);

//     // Mongoose Query
//     const totalUsers = await User.countDocuments(filter);

//     const users = await User.find(filter)
//       .populate("department")
//       .select("-password")
//       .sort({ createdAt: -1 })
//       .skip(skip)
//       .limit(limit);

//     console.log("Mongoose Users Count:", users.length);

//     res.status(200).json({
//       success: true,
//       totalUsers,
//       currentPage: page,
//       totalPages: Math.ceil(totalUsers / limit),
//       limit,
//       users,
//     });

//   } catch (error) {
//     console.error("ERROR:", error);

//     res.status(500).json({
//       success: false,
//       message: error.message,
//     });
//   }
// };

/*
========================================
Get All Users
GET /api/user
========================================
*/

export const getAllUsers = async (req, res) => {
  try {
    // ========================================
    // Query Parameters
    // ========================================

    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const search = req.query.search || "";
    const role = req.query.role || "";
    const status = req.query.status;
    // YAHAN
console.log("STATUS VALUE:", status);
console.log("STATUS TYPE:", typeof status);


    // ========================================
    // Filters
    // ========================================

    let filter = {};

    // Search
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { phone: { $regex: search, $options: "i" } },
      ];
    }

    // Role Filter
    if (role) {
      filter.role = role;
    }

    // Status Filter
    if (status !== undefined && status !== "") {
      filter.isActive = status === "true";
    }
    console.log("FILTER:", filter);

    // ========================================
    // Total Users
    // ========================================

    const totalUsers = await User.countDocuments(filter);
    // ========================================
    // Get Users
    // ========================================

    const users = await User.find(filter)
      .populate("department")
      .select("-password")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
console.log("USERS LENGTH:", users.length);
    // ========================================
    // Response
    // ========================================
console.log("Mongo DB:", mongoose.connection.name);


console.log("Total Users:",totalUsers );


console.log("users",users);
    res.status(200).json({
      success: true,
      totalUsers,
      currentPage: page,
      totalPages: Math.ceil(totalUsers / limit),
      limit,
      users,
    });
  } catch (error) {
  console.error(error);

  res.status(500).json({
    success: false,
    message: error.message,
  });
}
};


/*
========================================
Get Single User
GET /api/users/:id
========================================
*/

export const getSingleUser = async (req, res) => {
  try {

    const user = await User.findById(req.params.id)
      .populate("department")
      .select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User Not Found",
      });
    }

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
Update User
PUT /api/users/:id
========================================
*/

export const updateUser = async (req, res) => {
  try {

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User Not Found",
      });
    }

    user.name = req.body.name || user.name;
    user.email = req.body.email || user.email;
    user.phone = req.body.phone || user.phone;
    user.gender = req.body.gender || user.gender;
    user.dateOfBirth = req.body.dateOfBirth || user.dateOfBirth;
    user.address = req.body.address || user.address;
    user.cnic = req.body.cnic || user.cnic;
    user.emergencyContact =
      req.body.emergencyContact || user.emergencyContact;
    user.profileImage =
      req.body.profileImage || user.profileImage;

    const updatedUser = await user.save();

    res.status(200).json({
      success: true,
      message: "User Updated Successfully",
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
Delete User
DELETE /api/users/:id
========================================
*/

export const deleteUser = async (req, res) => {
  try {

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User Not Found",
      });
    }

    await user.deleteOne();

    res.status(200).json({
      success: true,
      message: "User Deleted Successfully",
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
Change User Status
PATCH /api/users/status/:id
========================================
*/

export const changeUserStatus = async (req, res) => {
  try {

    const { isActive } = req.body;

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User Not Found",
      });
    }

    user.isActive = isActive;

    await user.save();

    res.status(200).json({
      success: true,
      message: `User ${
        isActive ? "Activated" : "Deactivated"
      } Successfully`,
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
Change User Role
PATCH /api/users/role/:id
========================================
*/

export const changeUserRole = async (req, res) => {
  try {

    const { role } = req.body;

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User Not Found",
      });
    }

    user.role = role;

    await user.save();

    res.status(200).json({
      success: true,
      message: "User Role Updated Successfully",
      user,
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message,
    });

  }
};


