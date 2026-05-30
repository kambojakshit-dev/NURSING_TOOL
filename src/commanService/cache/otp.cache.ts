import NodeCache from "node-cache";

export const otpCache = new NodeCache({
  stdTTL: 600, // 10 minutes
  checkperiod: 120
});
