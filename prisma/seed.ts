import "dotenv/config"
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

const pool =new Pool ({connectionString:process.env.DATABASE_URL});
const adapter = new PrismaPg(pool);
const prisma =new PrismaClient({adapter});

async function main(){
    const email = process.env.ADMIN_EMAIL || "admin@example.com";
    const password = process.env.ADMIN_PASSWORD || "Admin@123";

    const passwordHash =await bcrypt.hash(password,10);

    await prisma.adminUser.upsert({
        where:{email},
        update:{passwordHash},
        create:{email,passwordHash},
    });
    console.log(`Admin user seeded: ${email}`);
}

main().catch((e)=>{
    console.error(e);
    process.exit(1);
})
.finally(async()=>{
    await prisma.$disconnect();
    await pool.end();
})

