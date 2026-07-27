import { JwtService } from '@nestjs/jwt';
import { Injectable, BadRequestException, UnauthorizedException } from '@nestjs/common';
import { LoginDto } from './dto/login.dto';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {
    // Suntikkan Prisma ke dalam Service ini
    constructor(
        private prisma: PrismaService,
        private jwtService: JwtService // <-- Tambahan suntikan JwtService
    ) { }

    async register(data: RegisterDto) {
        // 1. Cek apakah username sudah dipakai
        const existingUser = await this.prisma.user.findUnique({
            where: { username: data.username },
        });

        if (existingUser) {
            throw new BadRequestException('Username sudah terpakai!');
        }

        // 2. Mesin Giling: Hash Password
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(data.password, saltRounds);

        // 3. Masukkan ke Database
        const newUser = await this.prisma.user.create({
            data: {
                username: data.username,
                password: hashedPassword, // Ingat: Jangan simpan data.password asli!
            },
        });

        // 4. Trik Keamanan: Pisahkan password dari data sebelum dikirim balik ke layar
        const { password, ...userTanpaPassword } = newUser;

        return {
            message: 'Registrasi berhasil!',
            user: userTanpaPassword
        };
    }

    async login(data: LoginDto) {
        // 1. Cari user di database
        const user = await this.prisma.user.findUnique({
            where: { username: data.username },
        });

        // 2. Tolak jika user tidak ada (Pesan dibuat SAMAR demi keamanan)
        if (!user) {
            throw new UnauthorizedException('Username atau Password salah!');
        }

        // 3. Gunakan bcrypt untuk mencocokkan teks asli vs hash di database
        const isPasswordValid = await bcrypt.compare(data.password, user.password);

        // 4. Tolak jika password salah (Pesan SAMA persis demi keamanan)
        if (!isPasswordValid) {
            throw new UnauthorizedException('Username atau Password salah!');
        }

        // 5. Jika lolos semua, buang password dari data sebelum dikirim
        const { password, ...userTanpaPassword } = user;

        // 6. Cetak Gelang JWT (Bungkus ID dan Username ke dalam tiket)
        const tiketPayload = {
            sub: user.id,
            username: user.username,
            role: user.role
        };
        const tiketJwt = await this.jwtService.signAsync(tiketPayload);

        return {
            message: 'Login sukses! Selamat datang kembali.',
            token: tiketJwt, // <-- Berikan tiket yang sudah dicetak ke User!
            user: userTanpaPassword
        };

    }

    async getAllUsers() {
        const semuaUser = await this.prisma.user.findMany();

        const userAman = semuaUser.map((orang) => {
            const { password, ...dataTanpaPassword } = orang;

            return dataTanpaPassword;
        });
        return userAman;
    }
}
