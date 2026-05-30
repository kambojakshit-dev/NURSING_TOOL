import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import SuperAdminRouter from "./api/superAdmin/superAdminRouter";
import UserRouter from "./api/authentication/UserRouter";
import documentRouter from "./api/documents/DocumentsRouter";
import faqRouter from "./api/faqs/FaqRouter";
import ContactRequestRouter from "./api/contactRequest/ContactRequestRouter";
import db from "./config/db";
import { env } from "./config/env";
import swaggerUi from "swagger-ui-express";
import { swaggerSpec } from "./config/swagger";
import fileUpload from "express-fileupload";
import fs from 'fs';
import https from 'https';
import http from 'http';
import PFTRouter from "./api/PFT/PFTRouter";
import screeningRouter from "./api/ScreeningWorkflow/ScreeningRouter";
const app = express();
const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
  "http://localhost:3000",
  "https://meanstack.smartdatainc.com:8103",
  "https://meanstack.smartdatainc.com:8104",
  "https://meanstack.smartdatainc.com:8111",
  "http://3.210.39.221:3001",
  "http://3.210.39.221:3002"
];

app.use(cors({
  origin: function (origin, callback) {
    if (!origin) return callback(null, true);
    
    if (allowedOrigins.indexOf(origin) === -1) {
      const msg = 'The CORS policy for this site does not allow access from the specified Origin.';
      return callback(new Error(msg), false);
    }
    return callback(null, true);
  },

  credentials: true,
  exposedHeaders: ['set-cookie'] 
}));
app.use(
  fileUpload({
    createParentPath: true,
    limits: { fileSize: 20 * 1024 * 1024 } 
  })
);

 const options = {
        key: fs.readFileSync("/home/ubuntu/ssl/privkey.pem"),
        cert: fs.readFileSync("/home/ubuntu/ssl/fullchain.pem"),
    };

app.use(express.json());
app.use(cookieParser());

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use('/api/pft',PFTRouter)
app.use("/api/user", UserRouter);
app.use('/api/super-admin',SuperAdminRouter)
app.use('/api/document',documentRouter)
app.use('/api/faq',faqRouter)
app.use('/api/contact-request',ContactRequestRouter)
app.use('/api/screening',screeningRouter)


// START SERVER + CONNECT DB
async function startServer() {
  try {
    await db.connect();

    https.createServer(options, app).listen(env.PORT, () => {
      console.log(`🔐 Server running on https://localhost:${env.PORT}`);
      console.log(`Swagger docs available at https://localhost:${env.PORT}/api-docs`);
    });
    // http.createServer( app).listen(env.PORT, () => {
    //   console.log(` Server running on http://localhost:${env.PORT}`);
    //   console.log(`Swagger docs available at http://localhost:${env.PORT}/api-docs`);
    // });

  } catch (error) {
    console.error("Failed to start server ", error);
    process.exit(1);
  }
}

startServer();

export default app;
