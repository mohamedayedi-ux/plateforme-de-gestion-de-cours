import {
    Controller,
    Get,
    Post,
    UseGuards,
    Req,
    Res,
    Body,
    HttpCode,
    HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { GoogleAuthGuard } from './guards/google-auth.guard';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
    constructor(private authService: AuthService) { }

    @Get('google')
    @UseGuards(GoogleAuthGuard)
    @ApiOperation({ summary: 'Initiate Google OAuth login' })
    async googleAuth() {
        // Guard redirects to Google
    }

    @Get('google/callback')
    @UseGuards(GoogleAuthGuard)
    @ApiOperation({ summary: 'Google OAuth callback' })
    async googleAuthRedirect(@Req() req: any, @Res() res: Response) {
        const { user } = req.user;

        // Generate JWT tokens
        const tokens = await this.authService.generateJwtTokens(user);

        // Set httpOnly cookies
        res.cookie('access_token', tokens.accessToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 15 * 60 * 1000, // 15 minutes
        });

        res.cookie('refresh_token', tokens.refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        });

        // Redirect to frontend
        const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
        return res.redirect(`${frontendUrl}/dashboard`);
    }

    @Get('demo')
    @ApiOperation({ summary: 'Demo login bypass' })
    async demoAuth(@Res() res: Response) {
        // Only allow in development or if demo mode enabled
        if (process.env.NODE_ENV === 'production' && process.env.VITE_ENABLE_DEMO_MODE !== 'true') {
            return res.status(403).json({ message: 'Demo mode disabled' });
        }

        const user = await this.authService.validateDemoUser();
        const tokens = await this.authService.generateJwtTokens(user);

        // Set httpOnly cookies
        res.cookie('access_token', tokens.accessToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 15 * 60 * 1000,
        });

        res.cookie('refresh_token', tokens.refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 7 * 24 * 60 * 60 * 1000,
        });

        const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
        return res.redirect(`${frontendUrl}/dashboard`);
    }

    @Post('refresh')
    @HttpCode(HttpStatus.OK)
    @ApiOperation({ summary: 'Refresh access token' })
    async refresh(@Req() req: Request, @Res() res: Response) {
        const refreshToken = req.cookies['refresh_token'];

        if (!refreshToken) {
            return res.status(401).json({ message: 'No refresh token' });
        }

        const tokens = await this.authService.refreshAccessToken(refreshToken);

        res.cookie('access_token', tokens.accessToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 15 * 60 * 1000,
        });

        return res.json({ message: 'Token refreshed' });
    }

    @Post('logout')
    @UseGuards(JwtAuthGuard)
    @HttpCode(HttpStatus.OK)
    @ApiOperation({ summary: 'Logout user' })
    async logout(@Req() req: any, @Res() res: Response) {
        await this.authService.logout(req.user.id);

        res.clearCookie('access_token');
        res.clearCookie('refresh_token');

        return res.json({ message: 'Logged out successfully' });
    }

    @Get('me')
    @UseGuards(JwtAuthGuard)
    @ApiOperation({ summary: 'Get current user' })
    async getMe(@Req() req: any) {
        return req.user;
    }
}
