import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";
import morgan from "morgan";

import authRoutes from "./routes/authRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import employeeRoutes from "./routes/employeeRoutes.js";
import departmentRoutes from "./routes/departmentRoutes.js";
import payrollRoutes from "./routes/payrollRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import announcementRoutes from "./routes/announcementRoutes.js";
import performanceRoutes from "./routes/performanceRoutes.js";
import attendanceRoutes from "./routes/attendanceRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";
import settingsRoutes from "./routes/settingsRoutes.js";
import leavesRoutes from "./routes/leaveRoutes.js";

dotenv.config();

const app = express();


// =====================================================
// Body Parser
// =====================================================

app.use(express.json());

app.use(
    express.urlencoded({
        extended: true,
    })
);


// =====================================================
// Cookie Parser
// =====================================================

app.use(cookieParser());


// =====================================================
// CORS
// =====================================================

app.use(
    cors({
        origin: "http://localhost:5173",
        credentials: true,
    })
);


// =====================================================
// Logger
// =====================================================

app.use(morgan("dev"));


// =====================================================
// API Routes
// =====================================================

app.use(
    "/api/auth",
    authRoutes
);

app.use(
    "/api/dashboard",
    dashboardRoutes
);

app.use(
    "/api/user",
    userRoutes
);

app.use(
    "/api/employee",
    employeeRoutes
);

app.use(
    "/api/department",
    departmentRoutes
);

app.use(
    "/api/payroll",
    payrollRoutes
);

app.use(
    "/api/notification",
    notificationRoutes
);

app.use(
    "/api/announcement",
    announcementRoutes
);

app.use(
    "/api/performance",
    performanceRoutes
);

app.use(
    "/api/attendance",
    attendanceRoutes
);

app.use(
    "/api/reports",
    reportRoutes
);

app.use(
    "/api/settings",
    settingsRoutes
);

app.use(
    "/api/leave",
    leavesRoutes
);


// =====================================================
// Root API
// =====================================================

app.get(
    "/",
    (req, res) => {

        res.status(200).json({
            success: true,
            message:
                "Employee Management System API Running...",
        });

    }
);


// =====================================================
// Export
// =====================================================

export default app;