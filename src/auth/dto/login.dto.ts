import { IsNotEmpty, MinLength } from 'class-validator';

export class LoginDto {
    @IsNotEmpty({ message: 'Username wajib diisi untuk login!' })
    username: string;

    @IsNotEmpty()
    @MinLength(6, { message: 'Password tidak valid!' })
    password: string;
}
