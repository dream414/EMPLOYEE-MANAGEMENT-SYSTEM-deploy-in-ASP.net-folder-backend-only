import mongoose from "mongoose";


const attendanceSchema = new mongoose.Schema(

  {


    // Employee Reference
    employee: {

      type: mongoose.Schema.Types.ObjectId,

      ref: "Employee",

      required: true

    },



    // Attendance Date
    date: {

      type: Date,

      required: true

    },



    // Check In Time
    checkIn: {

      type: String,

      required: true

    },



    // Check Out Time
    checkOut: {

      type: String,

      default: ""

    },



    // Total Working Hours
    workingHours: {

      type: String,

      default: "0"

    },



    // Attendance Status
    status: {

      type: String,

      enum: [

        "Present",

        "Absent",

        "Late",

        "Half Day",

        "Leave"

      ],

      default: "Present"

    },



    // Additional Remarks
    remarks: {

      type: String,

      default: ""

    }


  },

  {

    timestamps: true

  }

);



const Attendance = mongoose.model(

  "Attendance",

  attendanceSchema

);



export default Attendance;