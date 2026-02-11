import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, VerifyCallback } from 'passport-google-oauth20';
import { AuthService } from '../auth.service';

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
    constructor(private authService: AuthService) {
        super({
            clientID: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
            callbackURL: process.env.GOOGLE_CALLBACK_URL,
            scope: [
                'email',
                'profile',
                'https://www.googleapis.com/auth/classroom.courses.readonly',
                'https://www.googleapis.com/auth/classroom.coursework.me.readonly',
                'https://www.googleapis.com/auth/classroom.announcements.readonly',
                'https://www.googleapis.com/auth/classroom.rosters.readonly',
                'https://www.googleapis.com/auth/drive.readonly',
            ],
            accessType: 'offline',
            prompt: 'consent',
        });
    }

    async validate(
        accessToken: string,
        refreshToken: string,
        profile: any,
        done: VerifyCallback,
    ): Promise<any> {
        try {
            const user = await this.authService.validateGoogleUser(profile);

            // Save OAuth tokens
            const expiresIn = 3600; // Google tokens typically expire in 1 hour
            const scope = profile._json.scope || '';

            await this.authService.saveOAuthTokens(
                user.id,
                accessToken,
                refreshToken,
                expiresIn,
                scope,
            );

            done(null, { user, accessToken, refreshToken });
        } catch (error) {
            done(error, false);
        }
    }
}
