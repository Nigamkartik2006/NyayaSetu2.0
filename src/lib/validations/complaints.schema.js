import { z } from "zod";

export const complaintSchema = z.object({
  title: z.string().trim().min(5).max(120),
  description: z.string().trim().min(20).max(5000),
  category: z.enum([
    "RAGGING",
    "HARASSMENT",
    "ASSAULT",
    "CORRUPTION",
    "OTHER",
  ]),
}).strict();