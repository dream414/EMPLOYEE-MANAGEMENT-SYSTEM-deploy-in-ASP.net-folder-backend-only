import Employee from "../models/Employee.js";
import User from "../models/User.js";
import Department from "../models/departmentModel.js";

// ========================================
// ADD EMPLOYEE
// ========================================

export const addEmployee = async (req, res) => {
  try {

    const {
      department,
      user,
      employeeId,
      employmentType,
      experience,
      shift,
      probationEndDate,
      skills,
      qualification,
      documents,
      notes,
    } = req.body;


    // ========================================
    // Check User Exists
    // ========================================

    const userExists = await User.findById(user);

    if (!userExists) {

      return res.status(404).json({
        success: false,
        message: "User Not Found",
      });

    }


    // ========================================
    // Check Department Exists
    // ========================================

    const departmentExists =
      await Department.findById(department);

    if (!departmentExists) {

      return res.status(404).json({
        success: false,
        message: "Department Not Found",
      });

    }


    // ========================================
    // Check Employee Already Exists
    // ========================================

    const employeeExists =
      await Employee.findOne({
        user,
      });

    if (employeeExists) {

      return res.status(400).json({
        success: false,
        message: "Employee Already Exists",
      });

    }


    // ========================================
    // Create Employee
    // ========================================

    const employee =
      await Employee.create({

        department,

        user,

        employeeId,

        employmentType,

        experience,

        shift,

        probationEndDate,

        skills,

        qualification,

        documents,

        notes,

      });


    // ========================================
    // Populate Response
    // ========================================

    const populatedEmployee =
      await Employee.findById(
        employee._id
      )
        .populate(
          "user",
          "name username email phone gender designation"
        )
        .populate(
          "department",
          "departmentName departmentCode status"
        );


    // ========================================
    // Response
    // ========================================

    return res.status(201).json({

      success: true,

      message:
        "Employee Added Successfully",

      employee:
        populatedEmployee,

    });

  } catch (error) {

    console.log(
      "Add Employee Error:",
      error
    );

    return res.status(500).json({

      success: false,

      message:
        error.message,

    });

  }
};


// ========================================
// GET ALL EMPLOYEES
// ========================================

export const getAllEmployees = async (
  req,
  res
) => {

  try {

    const page =
      Number(req.query.page) || 1;

    const limit =
      Number(req.query.limit) || 10;

    const skip =
      (page - 1) * limit;

    const search =
      req.query.search || "";

    const employmentType =
      req.query.employmentType || "";

    const shift =
      req.query.shift || "";


    // ========================================
    // Search Users
    // ========================================

    const userFilter = {};


    if (search) {

      userFilter.$or = [

        {
          name: {
            $regex: search,
            $options: "i",
          },
        },

        {
          email: {
            $regex: search,
            $options: "i",
          },
        },

        {
          phone: {
            $regex: search,
            $options: "i",
          },
        },

      ];

    }


    const users =
      await User.find(userFilter)
        .select("_id");


    const userIds =
      users.map(
        (user) => user._id
      );


    // ========================================
    // Employee Filters
    // ========================================

    const employeeFilter = {

      user: {
        $in: userIds,
      },

    };


    if (employmentType) {

      employeeFilter.employmentType =
        employmentType;

    }


    if (shift) {

      employeeFilter.shift =
        shift;

    }


    // ========================================
    // Count Employees
    // ========================================

    const totalEmployees =
      await Employee.countDocuments(
        employeeFilter
      );


    // ========================================
    // Get Employees
    // ========================================

    const employees =
      await Employee.find(
        employeeFilter
      )
        .populate(
          "user",
          "name username email phone gender designation"
        )
        .populate(
          "department",
          "departmentName departmentCode status"
        )
        .sort({
          createdAt: -1,
        })
        .skip(skip)
        .limit(limit);


    // ========================================
    // Response
    // ========================================

    return res.status(200).json({

      success: true,

      currentPage:
        page,

      totalPages:
        Math.ceil(
          totalEmployees / limit
        ),

      totalEmployees,

      employees,

    });

  } catch (error) {

    console.log(
      "Get All Employees Error:",
      error
    );

    return res.status(500).json({

      success: false,

      message:
        error.message,

    });

  }
};

// ========================================
// GET MY EMPLOYEE PROFILE
// Employee Dashboard
// GET /api/employee/me
// ========================================

// ========================================
// GET MY EMPLOYEE PROFILE
// Employee Dashboard
// GET /api/employee/me
// ========================================

export const getMyEmployee = async (req, res) => {
  try {

    // ========================================
    // Logged-in User ID
    // ========================================

    const userId = req.user._id;

    console.log(
      "========================================"
    );

    console.log(
      "LOGGED-IN USER ID:",
      userId
    );


    // ========================================
    // Find Employee Profile
    // ========================================

    const employee = await Employee.findOne({
      user: userId,
    })
      .populate(
        "user",
        "name username email phone gender designation"
      )
      .populate(
        "department",
        "departmentName departmentCode status"
      );


    // ========================================
    // Debug Employee
    // ========================================

    console.log(
      "EMPLOYEE FOUND:",
      employee
    );


    console.log(
      "EMPLOYEE DEPARTMENT:",
      employee?.department
    );


    console.log(
      "DEPARTMENT NAME:",
      employee?.department?.departmentName
    );


    console.log(
      "DEPARTMENT CODE:",
      employee?.department?.departmentCode
    );


    console.log(
      "========================================"
    );


    // ========================================
    // Employee Not Found
    // ========================================

    if (!employee) {

      return res.status(404).json({

        success: false,

        message:
          "Employee Profile Not Found",

      });

    }


    // ========================================
    // Response
    // ========================================

    return res.status(200).json({

      success: true,

      employee,

    });

  } catch (error) {

    console.log(
      "Get My Employee Error:",
      error
    );

    return res.status(500).json({

      success: false,

      message:
        error.message,

    });

  }
};
// ========================================
// GET SINGLE EMPLOYEE
// ========================================

export const getSingleEmployee = async (
  req,
  res
) => {

  try {

    const employee =
      await Employee.findById(
        req.params.id
      )
        .populate(
          "user",
          "name username email phone gender designation"
        )
        .populate(
          "department",
          "departmentName departmentCode status"
        );


    // ========================================
    // Employee Not Found
    // ========================================

    if (!employee) {

      return res.status(404).json({

        success: false,

        message:
          "Employee Not Found",

      });

    }


    // ========================================
    // Response
    // ========================================

    return res.status(200).json({

      success: true,

      employee,

    });

  } catch (error) {

    console.log(
      "Get Single Employee Error:",
      error
    );

    return res.status(500).json({

      success: false,

      message:
        error.message,

    });

  }

};


// ========================================
// UPDATE EMPLOYEE
// ========================================

export const updateEmployee = async (
  req,
  res
) => {

  try {

    const employee =
      await Employee.findById(
        req.params.id
      );


    // ========================================
    // Employee Not Found
    // ========================================

    if (!employee) {

      return res.status(404).json({

        success: false,

        message:
          "Employee Not Found",

      });

    }


    // ========================================
    // Department
    // ========================================

    if (
      req.body.department !== undefined &&
      req.body.department !== ""
    ) {

      const departmentExists =
        await Department.findById(
          req.body.department
        );


      if (!departmentExists) {

        return res.status(404).json({

          success: false,

          message:
            "Department Not Found",

        });

      }


      employee.department =
        req.body.department;

    }


    // ========================================
    // Employment Type
    // ========================================

    employee.employmentType =
      req.body.employmentType ??
      employee.employmentType;


    // ========================================
    // Experience
    // ========================================

    employee.experience =
      req.body.experience ??
      employee.experience;


    // ========================================
    // Shift
    // ========================================

    employee.shift =
      req.body.shift ??
      employee.shift;


    // ========================================
    // Probation End Date
    // ========================================

    employee.probationEndDate =
      req.body.probationEndDate ??
      employee.probationEndDate;


    // ========================================
    // Skills
    // ========================================

    employee.skills =
      req.body.skills ??
      employee.skills;


    // ========================================
    // Qualification
    // ========================================

    employee.qualification =
      req.body.qualification ??
      employee.qualification;


    // ========================================
    // Documents
    // ========================================

    employee.documents =
      req.body.documents ??
      employee.documents;


    // ========================================
    // Notes
    // ========================================

    employee.notes =
      req.body.notes ??
      employee.notes;


    // ========================================
    // Save Employee
    // ========================================

    await employee.save();


    // ========================================
    // Get Updated Employee
    // ========================================

    const updatedEmployee =
      await Employee.findById(
        employee._id
      )
        .populate(
          "user",
          "name username email phone gender designation"
        )
        .populate(
          "department",
          "departmentName departmentCode status"
        );


    // ========================================
    // Response
    // ========================================

    return res.status(200).json({

      success: true,

      message:
        "Employee Updated Successfully",

      employee:
        updatedEmployee,

    });

  } catch (error) {

    console.log(
      "Update Employee Error:",
      error
    );

    return res.status(500).json({

      success: false,

      message:
        error.message,

    });

  }

};


// ========================================
// DELETE EMPLOYEE
// ========================================

export const deleteEmployee = async (
  req,
  res
) => {

  try {

    const employee =
      await Employee.findById(
        req.params.id
      );


    // ========================================
    // Employee Not Found
    // ========================================

    if (!employee) {

      return res.status(404).json({

        success: false,

        message:
          "Employee Not Found",

      });

    }


    // ========================================
    // Delete Employee
    // ========================================

    await employee.deleteOne();


    // ========================================
    // Response
    // ========================================

    return res.status(200).json({

      success: true,

      message:
        "Employee Deleted Successfully",

    });

  } catch (error) {

    console.log(
      "Delete Employee Error:",
      error
    );

    return res.status(500).json({

      success: false,

      message:
        error.message,

    });

  }

};