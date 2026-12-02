import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { randomBytes } from "node:crypto";

import { connectDatabase } from "./config/database.js";
import { Event } from "./models/event-model.js";
import { User } from "./models/user-model.js";
import { seedEvents } from "./data/seed-events.js";

async function seed() {
  try {
    await connectDatabase();

    // Eski etkinlikleri ve kullanıcıları temizle
    await Event.deleteMany({});
    await User.deleteMany({});

    // Seed kullanıcısı için rastgele parola oluştur
    const password = randomBytes(24).toString("hex");

    // Parolayı hash'le
    const passwordHash = await bcrypt.hash(password, 10);

    // Seed kullanıcısını oluştur
    const seedUser = await User.create({
      name: "Seed Kullanıcısı",
      email: "seed@kampus.com",
      passwordHash,
    });

    // Örnek etkinliklere sahip ata
    const events = seedEvents.map((event) => ({
      ...event,
      owner: seedUser._id,
    }));

    // Etkinlikleri veritabanına ekle
    const insertedEvents = await Event.insertMany(events);

    console.log("Seed kullanıcısı oluşturuldu.");
    console.log(`${insertedEvents.length} etkinlik eklendi.`);
    console.log("Seed işlemi tamamlandı.");
  } catch (err) {
    console.error("Seed hatası:", err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

await seed();