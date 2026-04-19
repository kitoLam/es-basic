import z from "zod"
import { UserRole } from "../../configs/enums/user.enum";

export const CreateUserDtoSchema = z.object({
  fullName: z.string().min(3, "Name must be at least 3 characters long"),
  email: z.string().email("Invalid email address"),
  role: z.enum(UserRole),
  phoneNumber: z.string().min(10, "Phone number must be at least 10 digits long"),
  
});
export type CreateUserDto = z.infer<typeof CreateUserDtoSchema>;
