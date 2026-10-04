import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AuthService } from '../service/auth.service';
import { Public } from '../decorators/public.decorator';
import { Throttle } from '@nestjs/throttler';
import { LoginDto } from '../dtos/login.dto';
import { RegisterDto } from '../dtos/register.dto';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('/login')
  @HttpCode(200)
  @ApiOperation({
    summary: 'User login',
    description: 'Authenticated a user and return JWT token and session token'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Login successfull',
    schema: {
      type: 'object',
      properties: {
        user: { type: 'string' },
        access_token: { type: 'string' },
        sessionToken: { type: 'string' },
        expiresIn: { type: 'string' },
      }
    }
  })
  @ApiResponse({ status: 401, description: 'Invalid credentials' })
  @Public()
  @Throttle({ short: { ttl: 60000, limit: 5 } })
  async login(@Body() login: LoginDto) {
    return this.authService.login(login)
  }

  @Post('/register')
  @HttpCode(201)
  @ApiOperation({
    summary: 'User registration',
    description: 'Create a new account from user to system'
  })
  @ApiResponse({ status: 201, description: 'Registration successfull' })
  @ApiResponse({ status: 400, description: 'Invalid registration data' })
  @ApiResponse({ status: 409, description: 'Email already registered' })
  @Throttle({ medium: { ttl: 60000, limit: 2 } })
  async register(@Body() register: RegisterDto) {
    return this.authService.login(register)
  }
}
