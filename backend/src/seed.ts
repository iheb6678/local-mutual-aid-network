import dotenv from "dotenv";
import mongoose from "mongoose";
import { connectDB } from "./config/db";
import User, { UserRole } from "./models/User";
import Mission, { MissionCategory } from "./models/Mission";
dotenv.config();
const run = async () => {
  await connectDB();
  await Promise.all([User.deleteMany(), Mission.deleteMany()]);
  const admin = await User.create({ fullName: "Admin User", email: "admin@entraide.com", password: "123456", role: UserRole.ADMIN, city: "Tunis" });
  const volunteer = await User.create({ fullName: "Student Volunteer", email: "volunteer@entraide.com", password: "123456", role: UserRole.VOLUNTEER, city: "Tunis", skills: ["Shopping", "Tutoring"] });
  const requester = await User.create({ fullName: "Local Association", email: "requester@entraide.com", password: "123456", role: UserRole.REQUESTER, city: "Tunis", phone: "+21600000000" });
  await Mission.create([
    { title: "Help with grocery shopping", description: "An elderly person needs help buying groceries this weekend.", category: MissionCategory.SHOPPING, city: "Tunis", address: "Centre ville", date: new Date(Date.now()+86400000*3), durationHours: 2, requester: requester._id },
    { title: "Math tutoring session", description: "Association needs a student volunteer for basic math support.", category: MissionCategory.TUTORING, city: "Ariana", date: new Date(Date.now()+86400000*5), durationHours: 1.5, requester: requester._id },
    { title: "Administrative paperwork help", description: "Help an elderly person fill a public service form.", category: MissionCategory.ADMIN_HELP, city: "Tunis", date: new Date(Date.now()+86400000*7), durationHours: 1, requester: requester._id }
  ]);
  console.log("Seed complete");
  console.log("Admin: admin@entraide.com / 123456");
  console.log("Volunteer: volunteer@entraide.com / 123456");
  console.log("Requester: requester@entraide.com / 123456");
  await mongoose.connection.close();
};
run();
