import mongoose from "mongoose";



const payrollSchema = new mongoose.Schema(

    {

        // ==========================
        // Employee Information
        // ==========================

        employee: {

            type: mongoose.Schema.Types.ObjectId,

            ref: "Employee",

            required: true,

        },



        department: {

            type: mongoose.Schema.Types.ObjectId,

            ref: "Department",

            required: true,

        },



        // ==========================
        // Salary Details
        // ==========================

        basicSalary: {

            type: Number,

            required: true,

            min: 0,

        },



        bonus: {

            type: Number,

            default: 0,

            min: 0,

        },



        deduction: {

            type: Number,

            default: 0,

            min: 0,

        },



        netSalary: {

            type: Number,

            required: true,

            min: 0,

        },



        // ==========================
        // Payroll Information
        // ==========================

        salaryMonth: {

            type: String,

            required: true,

        },



        salaryYear: {

            type: Number,

            required: true,

        },



        paymentDate: {

            type: Date,

            default: Date.now,

        },



        paymentStatus: {

            type: String,

            enum: [

                "Pending",

                "Paid"

            ],

            default: "Pending",

        },



        remarks: {

            type: String,

            trim: true,

        },



        // ==========================
        // Created By
        // ==========================

        createdBy: {

            type: mongoose.Schema.Types.ObjectId,

            ref: "User",

            required: true,

        },

    },

    {

        timestamps: true,

    }

);



const Payroll = mongoose.model(

    "Payroll",

    payrollSchema

);



export default Payroll;