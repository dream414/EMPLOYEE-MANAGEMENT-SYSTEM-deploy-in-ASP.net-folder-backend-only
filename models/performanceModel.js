import mongoose from "mongoose";



const performanceSchema = new mongoose.Schema(

    {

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



        reviewPeriod: {

            type: String,

            required: true,

            trim: true,

        },



        reviewDate: {

            type: Date,

            required: true,

        },



        reviewer: {

            type: mongoose.Schema.Types.ObjectId,

            ref: "User",

            required: true,

        },



        rating: {

            type: Number,

            required: true,

            min: 1,

            max: 10,

        },



        strengths: {

            type: String,

            trim: true,

            default: "",

        },



        weaknesses: {

            type: String,

            trim: true,

            default: "",

        },



        goals: {

            type: String,

            trim: true,

            default: "",

        },



        remarks: {

            type: String,

            trim: true,

            default: "",

        },



        status: {

            type: String,

            enum: [

                "Pending",

                "Completed",

            ],

            default: "Pending",

        },

    },

    {

        timestamps: true,

    }

);



const Performance = mongoose.model(

    "Performance",

    performanceSchema

);



export default Performance;