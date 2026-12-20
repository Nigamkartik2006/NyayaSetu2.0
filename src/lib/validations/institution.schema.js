
import { z } from "zod";

export const institutionSchema = z.object({
  name: z.string().trim().min(3, "Institution name is too short"),

  code: z.string()
    .trim()
    .min(3, "Institution code is too short")
    .max(20)
    .transform((value) => value.toUpperCase()),

  email: z.string()
    .trim()
    .email("Invalid email address")
    .transform((value) => value.toLowerCase()),

  address: z.string().trim().min(5, "Address is too short"),
});
