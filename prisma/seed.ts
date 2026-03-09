import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";

const adapter = new PrismaPg({
    connectionString: process.env.DATABASE_URL,
});

const prisma = new PrismaClient({ adapter });

async function main() {
    console.log("🌱 Seeding database...\n");

    // Admin user
    const adminEmail = "admin@desksync.com";
    const adminPassword = "AdminSecure123!";
    const adminName = "System Admin";

    // Check if admin already exists
    const existingAdmin = await prisma.user.findUnique({
        where: { email: adminEmail },
    });

    if (existingAdmin) {
        console.log(`✅ Admin user already exists: ${adminEmail}\n`);
    } else {
        const hashedPassword = await bcrypt.hash(adminPassword, 10);

        const admin = await prisma.user.create({
            data: {
                email: adminEmail,
                name: adminName,
                passwordHash: hashedPassword,
                role: "ADMIN",
            },
        });

        console.log(`✅ Admin user created successfully!`);
        console.log(`   Email: ${admin.email}`);
        console.log(`   Name: ${admin.name}`);
        console.log(`   Role: ${admin.role}`);
        console.log(`   Password: ${adminPassword}\n`);
    }

    // Optional: Create sample member user
    const memberEmail = "member@desksync.com";
    const memberPassword = "MemberSecure123!";
    const memberName = "Test Member";

    const existingMember = await prisma.user.findUnique({
        where: { email: memberEmail },
    });

    if (existingMember) {
        console.log(`✅ Member user already exists: ${memberEmail}\n`);
    } else {
        const hashedPassword = await bcrypt.hash(memberPassword, 10);

        const member = await prisma.user.create({
            data: {
                email: memberEmail,
                name: memberName,
                passwordHash: hashedPassword,
                role: "MEMBER",
            },
        });

        console.log(`✅ Member user created successfully!`);
        console.log(`   Email: ${member.email}`);
        console.log(`   Name: ${member.name}`);
        console.log(`   Role: ${member.role}`);
        console.log(`   Password: ${memberPassword}\n`);
    }

    // Optional: Create sample desks
    const deskLabels = [
        { label: "Desk A1", type: "STANDARD" },
        { label: "Desk A2", type: "STANDING" },
        { label: "Desk B1", type: "QUIET_ZONE" },
        { label: "Desk B2", type: "STANDARD" },
    ];

    console.log(`🛏️  Creating sample desks...\n`);
    for (const deskData of deskLabels) {
        const existingDesk = await prisma.desk.findUnique({
            where: { label: deskData.label },
        });

        if (existingDesk) {
            console.log(`  ✅ Desk already exists: ${deskData.label}`);
        } else {
            const desk = await prisma.desk.create({
                data: {
                    label: deskData.label,
                    type: deskData.type as any,
                },
            });
            console.log(`  ✅ Created: ${desk.label} (${desk.type})`);
        }
    }

    console.log(`\n✨ Seeding complete!`);
}

main()
    .catch((e) => {
        console.error("❌ Seed error:", e);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
