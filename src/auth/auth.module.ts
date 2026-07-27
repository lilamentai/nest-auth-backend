import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { JwtModule } from '@nestjs/jwt'; // <-- 1. Import Mesin JWT

@Module({
  imports: [
    PrismaModule,
    // 2. Pasang dan atur Mesin JWT di sini
    JwtModule.register({
      global: true, // Supaya tiket ini bisa diakui di seluruh aplikasi
      secret: process.env.JWT_SECRET || 'rahasia_default', // Tinta Kunci Stempel
      signOptions: { expiresIn: '15m' }, // Masa berlaku 15 menit, persis seperti tebakanmu!
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService]
})
export class AuthModule { }
