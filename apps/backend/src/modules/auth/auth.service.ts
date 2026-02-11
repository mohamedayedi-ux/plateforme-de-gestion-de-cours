import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { UsersService } from '../users/users.service';
import { User } from '@prisma/client';
import { encrypt, decrypt } from '@/common/utils/encryption.util';

export interface JwtPayload {
    sub: string;
    email: string;
    role: string;
}

@Injectable()
export class AuthService {
    constructor(
        private prisma: PrismaService,
        private usersService: UsersService,
        private jwtService: JwtService,
    ) { }

    async validateGoogleUser(profile: any): Promise<User> {
        const { id: googleId, emails, displayName, photos } = profile;
        const email = emails[0]?.value;
        const avatar = photos[0]?.value;

        if (!email) {
            throw new UnauthorizedException('No email found in Google profile');
        }

        let user = await this.usersService.findByGoogleId(googleId);

        if (!user) {
            user = await this.usersService.create({
                email,
                name: displayName || email,
                googleId,
                avatar,
            });
        }

        return user;
    }

    async validateDemoUser(): Promise<User> {
        const demoGoogleId = 'demo-user-123';
        const demoEmail = 'demo@example.com';
        const demoName = 'Utilisateur Démo';

        let user = await this.usersService.findByGoogleId(demoGoogleId);

        if (!user) {
            // Check if user exists by email first to avoid constraint violation
            const existingUser = await this.usersService.findByEmail(demoEmail);
            if (existingUser) {
                // Update existing user with demo googleId
                user = await this.usersService.update(existingUser.id, {
                    googleId: demoGoogleId,
                    name: demoName,
                });
            } else {
                user = await this.usersService.create({
                    email: demoEmail,
                    name: demoName,
                    googleId: demoGoogleId,
                    avatar: 'https://ui-avatars.com/api/?name=Demo+User&background=random',
                });
            }
        }

        return user;
    }

    async saveOAuthTokens(
        userId: string,
        accessToken: string,
        refreshToken: string,
        expiresIn: number,
        scope: string,
    ) {
        const expiresAt = new Date(Date.now() + expiresIn * 1000);

        await this.prisma.oAuthToken.upsert({
            where: { userId },
            create: {
                userId,
                accessTokenEncrypted: encrypt(accessToken),
                refreshTokenEncrypted: encrypt(refreshToken),
                expiresAt,
                scope,
            },
            update: {
                accessTokenEncrypted: encrypt(accessToken),
                refreshTokenEncrypted: encrypt(refreshToken),
                expiresAt,
                scope,
            },
        });
    }

    async getOAuthTokens(userId: string) {
        const tokenRecord = await this.prisma.oAuthToken.findUnique({
            where: { userId },
        });

        if (!tokenRecord) {
            return null;
        }

        return {
            accessToken: decrypt(tokenRecord.accessTokenEncrypted),
            refreshToken: decrypt(tokenRecord.refreshTokenEncrypted),
            expiresAt: tokenRecord.expiresAt,
        };
    }

    async generateJwtTokens(user: User) {
        const payload: JwtPayload = {
            sub: user.id,
            email: user.email,
            role: user.role,
        };

        const accessToken = this.jwtService.sign(payload, {
            expiresIn: process.env.JWT_EXPIRATION || '15m',
            secret: process.env.JWT_SECRET,
        });

        const refreshToken = this.jwtService.sign(payload, {
            expiresIn: process.env.JWT_REFRESH_EXPIRATION || '7d',
            secret: process.env.JWT_REFRESH_SECRET,
        });

        return {
            accessToken,
            refreshToken,
        };
    }

    async refreshAccessToken(refreshToken: string) {
        try {
            const payload = this.jwtService.verify(refreshToken, {
                secret: process.env.JWT_REFRESH_SECRET,
            });

            const user = await this.usersService.findById(payload.sub);

            if (!user) {
                throw new UnauthorizedException('User not found');
            }

            return this.generateJwtTokens(user);
        } catch (error) {
            throw new UnauthorizedException('Invalid refresh token');
        }
    }

    async logout(userId: string) {
        // Optionally revoke OAuth tokens
        await this.prisma.oAuthToken.deleteMany({
            where: { userId },
        });
    }
}
