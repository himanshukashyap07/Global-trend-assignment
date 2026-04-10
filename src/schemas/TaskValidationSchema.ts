import z from "zod";

export const TitleValidationSchema = z.object({
  title: z.string().min(1, "Title is required"),
});
