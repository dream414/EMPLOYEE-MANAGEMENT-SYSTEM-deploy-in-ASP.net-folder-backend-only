import mongoose from "mongoose";



const announcementSchema = new mongoose.Schema(

    {

        title: {

            type: String,

            required: true,

            trim: true,

        },



        description: {

            type: String,

            required: true,

            trim: true,

        },



        audience: {

            type: String,

            enum: [

                "All",

                "Admin",

                "HR",

                "Employee",

            ],

            default: "All",

        },



        postedBy: {

            type: mongoose.Schema.Types.ObjectId,

            ref: "User",

            required: true,

        },



        expiryDate: {

            type: Date,

        },



        isActive: {

            type: Boolean,

            default: true,

        },

    },

    {

        timestamps: true,

    }

);



const Announcement = mongoose.model(

    "Announcement",

    announcementSchema

);



export default Announcement;