import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    console.log('Seeding database...');

    // 1. Create Demo User
    const demoUser = await prisma.user.upsert({
        where: { googleId: 'demo-user-123' },
        update: {},
        create: {
            email: 'demo@example.com',
            name: 'Utilisateur Démo',
            googleId: 'demo-user-123',
            avatar: 'https://ui-avatars.com/api/?name=Demo+User&background=random',
            role: 'STUDENT',
        },
    });

    console.log(`Created user: ${demoUser.name}`);

    // 2. Create Courses
    const coursesData = [
        {
            googleCourseId: 'course-ia-101',
            name: 'Intelligence Artificielle 101',
            section: 'Informatique - S2',
            description: 'Introduction aux concepts de base de l\'IA et du Machine Learning.',
            room: 'Salle 302',
        },
        {
            googleCourseId: 'course-web-modern',
            name: 'Développement Web Moderne',
            section: 'Informatique - S1',
            description: 'Apprendre React, Next.js et les outils modernes de développement.',
            room: 'Labo Web',
        },
        {
            googleCourseId: 'course-db-adv',
            name: 'Bases de Données Avancées',
            section: 'Informatique - S2',
            description: 'Optimisation, NoSQL et architectures distribuées.',
            room: 'Salle 205',
        },
    ];

    const createdCourses = [];
    for (const data of coursesData) {
        const course = await prisma.course.upsert({
            where: { googleCourseId: data.googleCourseId },
            update: {},
            create: {
                ...data,
            },
        });
        createdCourses.push(course);

        // Add membership for demo user
        await prisma.courseMembership.upsert({
            where: {
                userId_courseId: {
                    userId: demoUser.id,
                    courseId: course.id,
                },
            },
            update: {},
            create: {
                userId: demoUser.id,
                courseId: course.id,
                roleInCourse: 'STUDENT',
            },
        });
    }

    console.log(`Created ${createdCourses.length} courses with memberships`);

    // 3. Create Content Items
    for (const course of createdCourses) {
        const contents = [
            {
                googleId: `${course.googleCourseId}-content-1`,
                type: 'ANNOUNCEMENT',
                title: 'Bienvenue au cours !',
                body: 'Bonjour à tous, j\'espère que vous êtes prêts pour ce semestre.',
                contentHash: 'hash1',
                materials: JSON.stringify([{ type: 'link', title: 'Syllabus', url: 'https://example.com' }]),
            },
            {
                googleId: `${course.googleCourseId}-content-2`,
                type: 'COURSEWORK',
                title: 'TP n°1 : Introduction',
                body: 'Veuillez soumettre vos résultats avant la fin de la semaine.',
                contentHash: 'hash2',
                dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
                materials: JSON.stringify([{ type: 'driveFile', title: 'Enoncé TP1', id: 'file123' }]),
            },
        ];

        for (const content of contents) {
            await prisma.contentItem.upsert({
                where: {
                    googleId_courseId: {
                        googleId: content.googleId,
                        courseId: course.id,
                    },
                },
                update: {},
                create: {
                    ...content,
                    courseId: course.id,
                },
            });
        }
    }

    console.log('Created content items for each course');

    // 4. Create Summaries
    for (const course of createdCourses) {
        await prisma.summary.create({
            data: {
                courseId: course.id,
                title: `Résumé : ${course.name}`,
                shortText: `Ceci est un résumé automatique des points clés du cours de ${course.name}.`,
                longTextMarkdown: `
# Points Clés - ${course.name}

## Introduction
Ce cours couvre les fondamentaux de **${course.name}**. Les étudiants apprendront les bases théoriques et pratiques.

## Chapitres Importants
1. Concepts fondamentaux
2. Méthodologies avancées
3. Études de cas réels

## Conclusion
Maîtriser ces sujets est essentiel pour la suite du cursus.
        `,
                keywords: JSON.stringify(['Introduction', 'Concepts', 'Pratique']),
                status: 'APPROVED',
                createdBy: demoUser.id,
                approvedBy: demoUser.id,
                approvedAt: new Date(),
            },
        });
    }

    console.log('Created summaries for each course');
    console.log('Seeding completed successfully!');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
