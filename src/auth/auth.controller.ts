import { Controller, Post, Body, Get, UseGuards, Request, UnauthorizedException, Req } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto'; // <-- Import LoginDto
import { JwtGuard } from './jwt.guard';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) { }

  @Post('register')
  async register(@Body() body: RegisterDto) {
    return this.authService.register(body);
  }

  // <-- TAMBAHKAN RUTE LOGIN DI SINI
  @Post('login')
  async login(@Body() body: LoginDto) {
    return this.authService.login(body);
  }

  @UseGuards(JwtGuard)
  @Get('profile')
  getProfile(@Request() req) {
    return {
      message: 'Selamat datang di area rahasia VIP!!',
      identitasKamu: req.user
    };
  }
  @UseGuards(JwtGuard)
  @Get('admin-dashboard')
  getAdminData(@Request() req) {
    if (req.user.role !== 'ADMIN') {
      throw new UnauthorizedException('Eits, kamu bukan Etmin! Nono masukk!');
    }

    return {
      message: 'Selamat datang, Wahai Etmin!',
      rahasiaPerusahaan: 'Ini adalah data super rahasia yang hanya boleh dilihat oleh eksekutif.'
    };
  }

  @UseGuards(JwtGuard)
  @Get('users')
  async getUsers(@Request() req) {
    if (req.user.role !== 'ADMIN') {
      throw new UnauthorizedException('Kamu bukan etmin, nono masukkk :c');
    }

    const daftarPengguna = await this.authService.getAllUsers();

    return {
      message: 'Selamat datang, Wahai Etmin!',
      data: daftarPengguna
    };
  }
}
