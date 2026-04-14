import { z } from "zod";

export const loginSchema = z.object({
  email: z
    .string()
    .min(1, { message: "emailRequired" })
    .email({ message: "emailInvalid" }),
  password: z
    .string()
    .min(1, { message: "passwordRequired" })
    .min(6, { message: "passwordMin" }),
});
