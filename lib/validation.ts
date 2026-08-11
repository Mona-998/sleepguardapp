import { z } from "zod";

export const signupSchema = z
  .object({
    firstName: z.string().trim().min(1, "Enter your first name"),
    lastName: z.string().trim().min(1, "Enter your last name"),
    email: z.string().trim().email("Enter a valid email address"),
    password: z
      .string()
      .min(8, "Use 8 or more characters")
      .regex(/[A-Za-z]/, "Include at least one letter")
      .regex(/[0-9]/, "Include at least one number"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });
export type SignupData = z.infer<typeof signupSchema>;

export const signinSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(1, "Enter your password"),
});
export type SigninData = z.infer<typeof signinSchema>;

// Matches serial numbers like SPG-001 (prefix + dash + exactly 3 digits)
export const pairDeviceSchema = z.object({
  serial: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^SPG-\d{3}$/, "Serial number should look like SPG-001"),
});
export type PairDeviceData = z.infer<typeof pairDeviceSchema>;

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
});
export type ForgotPasswordData = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z
  .object({
    token: z.string().min(1),
    password: z
      .string()
      .min(8, "Use 8 or more characters")
      .regex(/[A-Za-z]/, "Include at least one letter")
      .regex(/[0-9]/, "Include at least one number"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });
export type ResetPasswordData = z.infer<typeof resetPasswordSchema>;
