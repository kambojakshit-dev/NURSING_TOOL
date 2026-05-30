import { env } from "../config/env";
import swaggerJsdoc from "swagger-jsdoc";
const swaggerOptions= {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "AI Nursing Tool API",
      version: "1.0.0",
      description: "Multi-tenant backend APIs for AI Nursing Tool"
    },
    servers: [
      {
        url: env.SWAGGER_SERVER_URL,
        // url: "http://localhost:3000",
        description: "Local Development Server"
      }
    ],
    components: {
      securitySchemes: {
        BearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT"
        }
      },
      headers: {
        TenantHeader: {
          description: "Tenant ID",
          schema: {
            type: "string"
          }
        }
      }
    },
    security: [
      {
        BearerAuth: []
      }
    ]
  },
  apis: ["./src/api/**/*.ts"]
};

export const swaggerSpec = swaggerJsdoc(swaggerOptions);
