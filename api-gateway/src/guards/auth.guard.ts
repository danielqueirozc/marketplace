import { ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthGuard } from '@nestjs/passport';
import { Observable } from 'rxjs';
import { Public } from '../auth/decorators/public.decorator';
import type { UserInfo as JwtUser }  from '../@types';

// interface JwtUser {
//   userId: string
//   email: string
//   role: string
// }

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(private reflector: Reflector) { // usado para pegar os metadados das minhas req
    super()
  }

  canActivate(context: ExecutionContext,): boolean | Promise<boolean> | Observable<boolean> {
    const isPublic = this.reflector.getAllAndOverride(Public, [
      context.getHandler(), // pegar qual o metodo
      context.getClass() // qual o controller que esta sendo verificado
    ])

    if (isPublic) return true

    return super.canActivate(context) // passando para o AuthGuard lidar
  }

  // vai pegar erro se tiver, o user se tiver, e as infos
  // deixei o metodo generico pq ele nao aceita um tipo especifico e se nao for possado nada especifico
  // o TUser assume que o tipo é JwtUser assim o metodo para de dar erro
 handleRequest<TUser = JwtUser>(error: Error | null, user: TUser | false): TUser {
  if (error || !user) {
    throw error || new UnauthorizedException()
  }
  return user
}

}
