import mongoose from "mongoose";



const notificationSchema = new mongoose.Schema(

    {

        employee: {

            type: mongoose.Schema.Types.ObjectId,

            ref: "Employee",

            required: true,

        },



        title: {

            type: String,

            required: true,

            trim: true,

        },



        message: {

            type: String,

            required: true,

            trim: true,

        },



        type: {

            type: String,

            enum: [

                "General",

                "Leave",

                "Payroll",

                "Announcement",

                "Warning",

            ],

            default: "General",

        },



        isRead: {

            type: Boolean,

            default: false,

        },



        sentBy: {

            type: mongoose.Schema.Types.ObjectId,

            ref: "User",

            required: true,

        },

    },

    {

        timestamps: true,

    }

);



const Notification = mongoose.model(

    "Notification",

    notificationSchema

);



export default Notification;