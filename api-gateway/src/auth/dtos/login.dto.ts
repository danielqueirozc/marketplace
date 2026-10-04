import { ApiProperty } from '@nestjs/swagger'
import { IsEmail, IsString, MinLength } from 'class-validator'

export class LoginDto {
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
}

// O TypeScript exige que toda propriedade tenha um valor garantido 
// logo de cara — seja um valor padrão, seja atribuída no constructor
// Sua classe não tem construtor nem valor padrão, 
// então ele não tem como saber que password vai receber algo, e reclama