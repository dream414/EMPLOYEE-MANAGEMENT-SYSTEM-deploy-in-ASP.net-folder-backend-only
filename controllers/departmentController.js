import Department from "../models/departmentModel.js";


// ============================
// Add Department
// ============================
const addDepartment = async (req, res) => {
  try {
    const { departmentName, departmentCode, description } = req.body;

    const existingDepartment = await Department.findOne({
      $or: [
        { departmentName },
        { departmentCode }
      ]
    });

    if (existingDepartment) {
      return res.status(400).json({
        message: "Department already exists",
      });
    }

    const department = await Department.create({
      departmentName,
      departmentCode,
      description,
      createdBy: req.user.id,
    });

    return res.status(201).json({
      message: "Department created successfully",
      department,
    });

  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};



// ============================
// Get All Departments
// ============================
const getDepartments = async (req, res) => {

  try {

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 5;
    const search = req.query.search || "";

    const skip = (page - 1) * limit;

    const query = {
      departmentName: {
        $regex: search,
        $options: "i",
      },
    };

    const totalDepartments = await Department.countDocuments(query);

    const departments = await Department.find(query)
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    return res.status(200).json({
      departments,
      currentPage: page,
      totalPages: Math.ceil(totalDepartments / limit),
      totalDepartments,
    });

  } catch (error) {

    return res.status(500).json({
      message: error.message,
    });

  }

};


// ============================
// Get Single Department
// ============================
const getDepartment = async (req, res) => {
  try {

    const department = await Department.findById(req.params.id)
      .populate("createdBy", "name email");


    if (!department) {
      return res.status(404).json({
        message: "Department not found",
      });
    }


    return res.status(200).json({
      department,
    });


  } catch (error) {

    return res.status(500).json({
      message: error.message,
    });

  }
};



// ============================
// Update Department
// ============================
const updateDepartment = async (req, res) => {
  try {

    const { departmentName, departmentCode, description, status } = req.body;


    const department = await Department.findByIdAndUpdate(
      req.params.id,
      {
        departmentName,
        departmentCode,
        description,
        status,
      },
      {
        new: true,
      }
    );


    if (!department) {
      return res.status(404).json({
        message: "Department not found",
      });
    }


    return res.status(200).json({
      message: "Department updated successfully",
      department,
    });


  } catch (error) {

    return res.status(500).json({
      message: error.message,
    });

  }
};



// ============================
// Delete Department
// ============================
const deleteDepartment = async (req, res) => {
  try {

    const department = await Department.findByIdAndDelete(
      req.params.id
    );


    if (!department) {
      return res.status(404).json({
        message: "Department not found",
      });
    }


    return res.status(200).json({
      message: "Department deleted successfully",
    });


  } catch (error) {

    return res.status(500).json({
      message: error.message,
    });

  }
};



export {
  addDepartment,
  getDepartments,
  getDepartment,
  updateDepartment,
  deleteDepartment,
};