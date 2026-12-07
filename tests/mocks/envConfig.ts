import { TPublicEnvConfig } from "@/context/EnvConfig";

export const envConfig: TPublicEnvConfig = {
  BACKEND_API_URL: "https://app.climatepolicyradar.org/api/v1",
  TARGETS_URL: "https://cpr-production-targets-json-store.s3.eu-west-1.amazonaws.com",
  CDN_URL: "https://cdn.climatepolicyradar.org",
  CONCEPTS_API_URL: "https://api.climatepolicyradar.org",
  API_URL: "https://api.climatepolicyradar.org",
  ADOBE_API_KEY: "dca9187b65294374a6367824df902fdf",
  REDIRECT_FILE: "redirects.json",
  APP_URL: "http://localhost:3000",
};
