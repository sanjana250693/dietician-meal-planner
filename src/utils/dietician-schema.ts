import { z } from "zod";

export const titleOptions = [
	"Registered Dietitian (RD)",
	"Clinical Dietitian",
	"Nutritionist",
	"Consultant Dietitian",
];

export const specialisationOptions = [
	"Diabetes",
	"Weight Loss",
	"PCOS",
	"Sports Nutrition",
	"Gut Health",
];

export const signupSchema = z.object({
	fullname: z.string().min(1, "Full name is required"),
	title: z.string().min(1, "Select a title"),
	specialisation: z.string().min(1, "Select a specialisation"),
	license: z.string().min(1, "License is required"),
	clinic: z.string().min(1, "Clinic is required"),
	email: z.string().email("Invalid email"),
	password: z.string().min(6, "Min 6 characters"),
	phonenumber: z
		.string()
		.regex(/^\+45\d{8}$/, "Enter valid Danish number (+4512345678)"),
});

export const loginSchema = z.object({
	email: z.string().email("Enter a valid email"),
	password: z.string().min(6, "Min 6 chars"),
});

export type SignupType = z.infer<typeof signupSchema>;
export type LoginType = z.infer<typeof loginSchema>;
