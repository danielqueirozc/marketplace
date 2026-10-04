import { ApiProperty } from '@nestjs/swagger'
import { IsEmail, IsOptional, IsString, MinLength } from 'class-validator'

const Role = {
  User: 'user',
  Admin: 'admin',
  Seller: 'seller',
} as const

type Role = typeof Role[keyof typeof Role] // 'user' | 'admin' | 'seller'

export class RegisterDto {
  @ApiProperty({
    description: 'Email do usuário',
    example: 'user@example.com'
  })
  @IsEmail()
  email!: string // !: confia em mim, isso vai ser preenchido depois

   @ApiProperty({
    description: 'Senha do usuário',
    example: 'password123'
  })
  @IsString()
  @MinLength(6)
  password!: string

  @ApiProperty({
    description: 'Primeiro nome',
    example: 'João'
  })
  @IsString()
  firstName!: string

  @ApiProperty({
    description: 'Segundo nome',
    example: 'Silva'
  })
  @IsString()
  lastName!: string

  @ApiProperty({
    description: 'Role do usuário',
    example: 'user',
    enum: Object.values(Role)
  })
  @IsOptional()
  @IsString()
  role?: Role = Role.User
}

// O TypeScript exige que toda propriedade tenha um valor garantido 
// logo de cara — seja um valor padrão, seja atribuída no constructor
// Sua classe não tem construtor nem valor padrão, 
// então ele não tem como saber que password vai receber algo, e reclama