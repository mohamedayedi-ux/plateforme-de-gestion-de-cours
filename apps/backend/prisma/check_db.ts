import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    console.log('--- DB CHECK ---');
    const userCount = await prisma.user.count();
    const courseCount = await prisma.course.count();
    const summaryCount = await prisma.summary.count();
    const membershipCount = await prisma.courseMembership.count();

    console.log(`Users: ${userCount}`);
    console.log(`Courses: ${courseCount}`);
    console.log(`Summaries: ${summaryCount}`);
    console.log(`Memberships: ${membershipCount}`);

    if (courseCount > 0) {
        const firstCourse = await prisma.course.findFirst();
        console.log(`Sample Course: ${firstCourse?.name}`);
    }

    const demoUser = await prisma.user.findUnique({ where: { googleId: 'demo-user-123' } });
    console.log(`Demo User ID: ${demoUser?.id || 'NOT FOUND'}`);

    if (demoUser) {
        const userCourses = await prisma.courseMembership.findMany({
            where: { userId: demoUser.id },
            include: { course: true }
        });
        console.log(`Demo User has ${userCourses.length} courses linked.`);
    }
}

main()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
