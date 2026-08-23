import Announcement from "../models/announcementModel.js";



// =========================================
// Create Announcement
// =========================================

export const createAnnouncement = async (

    req,

    res

) => {

    try {

        const {

            title,

            description,

            audience,

            expiryDate,

        } = req.body;



        const announcement =

            await Announcement.create({

                title,

                description,

                audience,

                expiryDate,

                postedBy: req.user.id,

            });



        res.status(201).json({

            success: true,

            message:

                "Announcement created successfully.",

            announcement,

        });

    }

    catch (error) {

        res.status(500).json({

            success: false,

            message: error.message,

        });

    }

};
// =========================================
// Get All Announcements
// =========================================

export const getAllAnnouncements = async (

    req,

    res

) => {

    try {

        const page =

            Number(req.query.page) || 1;



        const limit =

            Number(req.query.limit) || 10;



        const search =

            req.query.search || "";



        const skip =

            (page - 1) * limit;



        const query = {

            title: {

                $regex: search,

                $options: "i",

            },

        };



        const announcements =

            await Announcement.find(query)

                .populate(

                    "postedBy",

                    "name email role"

                )

                .sort({

                    createdAt: -1,

                })

                .skip(skip)

                .limit(limit);



        const total =

            await Announcement.countDocuments(

                query

            );



        res.status(200).json({

            success: true,

            announcements,

            currentPage: page,

            totalPages: Math.ceil(

                total / limit

            ),

            totalAnnouncements: total,

        });

    }

    catch (error) {

        res.status(500).json({

            success: false,

            message: error.message,

        });

    }

};



// =========================================
// Get Single Announcement
// =========================================

export const getAnnouncement = async (

    req,

    res

) => {

    try {

        const announcement =

            await Announcement.findById(

                req.params.id

            ).populate(

                "postedBy",

                "name email role"

            );



        if (!announcement) {

            return res.status(404).json({

                success: false,

                message:

                    "Announcement not found.",

            });

        }



        res.status(200).json({

            success: true,

            announcement,

        });

    }

    catch (error) {

        res.status(500).json({

            success: false,

            message: error.message,

        });

    }

};
// =========================================
// Get Employee Announcements
// =========================================

// export const getEmployeeAnnouncements = async (

//     req,

//     res

// ) => {

//     try {

//         const announcements =

//             await Announcement.find({

//                 isActive: true,

//                 $or: [

//                     {

//                         audience: "All",

//                     },

//                     {

//                         audience: req.user.role,

//                     },

//                 ],

//             })

//                 .populate(

//                     "postedBy",

//                     "name"

//                 )

//                 .sort({

//                     createdAt: -1,

//                 });



//         res.status(200).json({

//             success: true,

//             announcements,

//         });

//     }

//     catch (error) {

//         res.status(500).json({

//             success: false,

//             message: error.message,

//         });

//     }

// };

export const getEmployeeAnnouncements = async (req, res) => {

    try {

        console.log(
            "EMPLOYEE ANNOUNCEMENT CONTROLLER"
        );

        console.log(
            "USER:",
            req.user
        );

        console.log(
            "ROLE:",
            req.user?.role
        );


        const announcements =
            await Announcement.find({

                isActive: true,

                $or: [
                    {
                        audience: "All",
                    },
                    {
                        audience: req.user.role,
                    },
                ],

            })
            .populate(
                "postedBy",
                "name"
            )
            .sort({
                createdAt: -1,
            });


        console.log(
            "FOUND ANNOUNCEMENTS:",
            announcements.length
        );


        return res.status(200).json({

            success: true,

            announcements,

        });

    } catch (error) {

        console.error(
            "EMPLOYEE ANNOUNCEMENT ERROR:",
            error
        );

        return res.status(500).json({

            success: false,

            message: error.message,

        });

    }
};

// =========================================
// Update Announcement
// =========================================

// export const updateAnnouncement = async (

//     req,

//     res

// ) => {

//     try {

//         const announcement =

//             await Announcement.findByIdAndUpdate(

//                 req.params.id,

//                 req.body,

//                 {

//                     new: true,

//                     runValidators: true,

//                 }

//             );



//         if (!announcement) {

//             return res.status(404).json({

//                 success: false,

//                 message:

//                     "Announcement not found.",

//             });

//         }



//         res.status(200).json({

//             success: true,

//             message:

//                 "Announcement updated successfully.",

//             announcement,

//         });

//     }

//     catch (error) {

//         res.status(500).json({

//             success: false,

//             message: error.message,

//         });

//     }

// };



// =========================================
// Update Announcement
// =========================================

export const updateAnnouncement = async (
    req,
    res
) => {

    try {

        // =========================================
        // Find + Update Announcement
        // =========================================

        const announcement =
            await Announcement.findByIdAndUpdate(

                req.params.id,

                req.body,

                {
                    new: true,
                    runValidators: true,
                }

            )

            // =========================================
            // Populate Posted By
            // =========================================

            .populate(
                "postedBy",
                "name username email role"
            );


        // =========================================
        // Announcement Not Found
        // =========================================

        if (!announcement) {

            return res.status(404).json({

                success: false,

                message:
                    "Announcement not found.",

            });

        }


        // =========================================
        // Response
        // =========================================

        return res.status(200).json({

            success: true,

            message:
                "Announcement updated successfully.",

            announcement,

        });

    }

    catch (error) {

        console.error(
            "UPDATE ANNOUNCEMENT ERROR:",
            error
        );

        return res.status(500).json({

            success: false,

            message: error.message,

        });

    }

};




// =========================================
// Delete Announcement
// =========================================

export const deleteAnnouncement = async (

    req,

    res

) => {

    try {

        const announcement =

            await Announcement.findById(

                req.params.id

            );



        if (!announcement) {

            return res.status(404).json({

                success: false,

                message:

                    "Announcement not found.",

            });

        }



        await Announcement.findByIdAndDelete(

            req.params.id

        );



        res.status(200).json({

            success: true,

            message:

                "Announcement deleted successfully.",

        });

    }

    catch (error) {

        res.status(500).json({

            success: false,

            message: error.message,

        });

    }

};



// =========================================
// Export
// =========================================

export default {

    createAnnouncement,

    getAllAnnouncements,

    getAnnouncement,

    getEmployeeAnnouncements,

    updateAnnouncement,

    deleteAnnouncement,

};