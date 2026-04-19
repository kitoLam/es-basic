import express, { Application, Request, Response, NextFunction } from "express";
import helmet from "helmet";
import compression from "compression";
import morgan from "morgan";
import cors from "cors";
import { errorMiddleware } from "./middlewares/error-handler.middleware";
import { ApiResponse } from "./core/response";
import router from "./routers/index.router";
import { envConfig } from "./configs/env/env.config";
// import router from "./routes"; // TODO: Import your application routes here

// Initialize Express application
const app: Application = express();

// Trust proxy when deployed behind reverse proxies (Nginx, Cloudflare, Render...)
// This is necessary to correctly receive req.secure and x-forwarded-proto flags
app.set("trust proxy", 1);

/**
 * 1. HELMET - HTTP Header Security
 * - Protects the app from common web vulnerabilities
 * - Automatically sets secure HTTP headers
 * - Examples: X-Content-Type-Options, X-Frame-Options, X-XSS-Protection
 */
app.use(helmet());

/**
 * 2. CORS - Cross-Origin Resource Sharing
 * - Allows frontend applications to call this backend API
 * - origin: The frontend URLs allowed to access the API (currently allows all origins via '*')
 * - credentials: true -> allows sending cookies and authentication headers
 */
app.use(
  cors({
    origin: "*", 
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
    allowedHeaders: [
      "Authorization",
      "Authentication",
      "Content-Type",
    ],
    credentials: true,
  }),
);

/**
 * 3. COMPRESSION - Payload Compression
 * - Automatically compresses response bodies before sending them to the client
 * - Decreases data transfer size which significantly improves loading speed
 * - Especially useful for large JSON responses
 */
app.use(compression());

/**
 * 4. MORGAN - HTTP Request Logger
 * - Logs all HTTP requests to the console
 * - Format 'combined' (Standard Apache combined log output) logs comprehensive request info
 * - Extremely helpful for monitoring server traffic and debugging
 */
app.use(morgan("combined")); // Hint: You might want to use morgan("dev") in development for shorter logs

/**
 * 5. BODY PARSERS - Data Parsing Middlewares
 * - Parses incoming requests with JSON payloads (express.json)
 * - Parses incoming requests with urlencoded payloads (express.urlencoded)
 */
app.use(express.json({ limit: "10mb" })); // Limit added to prevent large payload attacks (DDoS)
app.use(express.urlencoded({ extended: true, limit: "10mb" }));


// ==============================================
// HEALTH CHECK ROUTES
// ==============================================

// Basic health check
app.get("/health", (req: Request, res: Response) => {
  res.json({ status: "OK", message: "API is running normally" });
});

// Advanced health check using standard ApiResponse
app.get("/api/health", (req: Request, res: Response) => {
  res.json(ApiResponse.success("Get Health check success"));
});


// Register main routers here.
app.use(`/api/${envConfig.apiVersion}`, router);


// ==============================================
// 404 NOT FOUND HANDLER
// ==============================================
// If no route matches the request above, this middleware will catch it
app.use((req: Request, res: Response, next: NextFunction) => {
  res.status(404).json(ApiResponse.error("Route not found", 404));
});

// ==============================================
// GLOBAL ERROR HANDLER
// ==============================================
// Collects and handles any errors thrown by the application logic securely
app.use(errorMiddleware);

export { app };
