// ✅ MUST be first — loads .env before any other imports
import "dotenv/config";

import express, { type Request, type Response, type NextFunction } from "express";
import { createServer } from "http";
import { registerRoutes } from "./routes";
import { serveStatic } from "./static";

const app = express();
const httpServer = createServer(app);

/* -------------------------------------------------------------------------- */
/*                            HTTP MODULE AUGMENTATION                         */
/* -------------------------------------------------------------------------- */
declare module "http" {
  interface IncomingMessage {
    rawBody?: Buffer;
  }
}

/* -------------------------------------------------------------------------- */
/*                                   MIDDLEWARE                                */
/* -------------------------------------------------------------------------- */
app.use(
  express.json({
    verify: (req, _res, buf) => {
      req.rawBody = buf;
    },
  })
);

app.use(express.urlencoded({ extended: false }));

/* -------------------------------------------------------------------------- */
/*                                   LOGGER                                    */
/* -------------------------------------------------------------------------- */
export function log(message: string, source = "express") {
  const formattedTime = new Date().toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });

  console.log(`${formattedTime} [${source}] ${message}`);
}

/* -------------------------------------------------------------------------- */
/*                             API REQUEST LOGGER                               */
/* -------------------------------------------------------------------------- */
app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;

  let capturedJsonResponse: unknown;

  const originalResJson = res.json.bind(res);
  res.json = (body: unknown) => {
    capturedJsonResponse = body;
    return originalResJson(body);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;

    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;

      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      log(logLine);
    }
  });

  next();
});

/* -------------------------------------------------------------------------- */
/*                               SERVER BOOTSTRAP                              */
/* -------------------------------------------------------------------------- */
(async () => {
  try {
    // Register API routes
    await registerRoutes(httpServer, app);

    // Global error handler (MUST be after routes)
    app.use(
      (err: any, _req: Request, res: Response, _next: NextFunction) => {
        const status = err.status || err.statusCode || 500;
        const message = err.message || "Internal Server Error";

        res.status(status).json({ message });
        log(`ERROR ${status}: ${message}`, "error");
      }
    );

    // Serve frontend
    if (process.env.NODE_ENV === "production") {
      serveStatic(app);
    } else {
      const { setupVite } = await import("./vite");
      await setupVite(httpServer, app);
    }

    // ✅ WINDOWS + RENDER + REPLIT SAFE
    const port = Number(process.env.PORT) || 5000;

    httpServer.listen(port, () => {
      log(`serving on port ${port}`);
    });
  } catch (error) {
    console.error("❌ Failed to start server:", error);
    process.exit(1);
  }
})();
