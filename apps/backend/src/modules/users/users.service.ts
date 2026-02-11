import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { User } from '@prisma/client';
import { UserRole } from '../../common/enums';

@Injectable()
export class UsersService {
    constructor(private prisma: PrismaService) { }

    async findById(id: string): Promise<User | null> {
        return this.prisma.user.findUnique({
            where: { id },
            include: {
                oauthToken: true,
            },
        });
    }

    async findByEmail(email: string): Promise<User | null> {
        return this.prisma.user.findUnique({
            where: { email },
        });
    }

    async findByGoogleId(googleId: string): Promise<User | null> {
        return this.prisma.user.findUnique({
            where: { googleId },
            include: {
                oauthToken: true,
            },
        });
    }

    async create(data: {
        email: string;
        name: string;
        googleId: string;
        avatar?: string;
        role?: UserRole;
    }): Promise<User> {
        return this.prisma.user.create({
            data: {
                email: data.email,
                name: data.name,
                googleId: data.googleId,
                avatar: data.avatar,
                role: data.role || UserRole.STUDENT,
            },
        });
    }

    async update(id: string, data: Partial<User>): Promise<User> {
        return this.prisma.user.update({
            where: { id },
            data,
        });
    }

    async delete(id: string): Promise<User> {
        return this.prisma.user.delete({
            where: { id },
        });
    }

    async findAll(): Promise<User[]> {
        return this.prisma.user.findMany({
            select: {
                id: true,
                email: true,
                name: true,
                avatar: true,
                role: true,
                createdAt: true,
                updatedAt: true,
                googleId: true,
                oauthToken: false,
            },
        });
    }
}
