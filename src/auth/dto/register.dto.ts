import { IsNotEmpty, MinLength } from 'class-validator';

export class RegisterDto {
    @IsNotEmpty({ message: 'Username tidak boleh kosong dong!' })
    username: string;

    @IsNotEmpty()
    @MinLength(6, { message: 'Password keamanan minimal 6 karakter!' })
    password: string;
}
