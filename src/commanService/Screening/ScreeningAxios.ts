import axios from "axios";
import { env } from "../../config/env";

export const ScreeningAxios = axios.create({
  baseURL: env.SCREENING_BASE_URL,
  auth: {
    username: env.SCREENING_API_USERNAME!,
    password: env.SCREENING_API_PASSWORD!,
  },
  headers: {
    "Content-Type": "application/json",
  },
});
