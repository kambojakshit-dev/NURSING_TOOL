import axios from "axios";
import { env } from "../../config/env";

export const PFTAxios = axios.create({
  baseURL: env.PFT_BASE_URL,
  auth: {
    username: env.PFT_API_USERNAME!,
    password: env.PFT_API_PASSWORD!,
  },
  headers: {
    "Content-Type": "application/json",
  },
});
