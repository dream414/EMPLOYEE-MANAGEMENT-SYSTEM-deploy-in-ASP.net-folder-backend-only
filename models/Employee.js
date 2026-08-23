import mongoose from "mongoose";

const employeeSchema = new mongoose.Schema(
  {
    /*
    ========================================
    User Reference
    ========================================
    */

  department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Department",
      required: true,
       },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    /*
    ========================================
    Employee ID
    ========================================
    */

    employeeId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    /*
    ========================================
    Employment Type
    ========================================
    */

    employmentType: {
      type: String,
      enum: [
        "Full Time",
        "Part Time",
        "Intern",
        "Contract",
      ],
      default: "Full Time",
    },

    /*
    ========================================
    Experience (Years)
    ========================================
    */

    experience: {
      type: Number,
      default: 0,
      min: 0,
    },

    /*
    ========================================
    Work Shift
    ========================================
    */

    shift: {
      type: String,
      enum: [
        "Morning",
        "Evening",
        "Night",
      ],
      default: "Morning",
    },
        /*
    ========================================
    Probation End Date
    ========================================
    */

    probationEndDate: {
      type: Date,
      default: null,
    },

    /*
    ========================================
    Skills
    ========================================
    */

    skills: [
      {
        type: String,
        trim: true,
      },
    ],

    /*
    ========================================
    Qualification
    ========================================
    */

    qualification: {
      type: String,
      trim: true,
      default: "",
    },

    /*
    ========================================
    Employee Documents
    ========================================
    */

    documents: [
      {
        title: {
          type: String,
          trim: true,
        },

        file: {
          type: String,
          default: "",
        },
      },
    ],

    /*
    ========================================
    HR / Admin Notes
    ========================================
    */

    notes: {
      type: String,
      trim: true,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

/*
========================================
Employee Model
========================================
*/

const Employee = mongoose.model(
  "Employee",
  employeeSchema
);

export default Employee;