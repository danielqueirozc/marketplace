import { createParamDecorator } from '@nestjs/common';
import { ExecutionContext } from '@nestjs/common'

export const CurrentUser = createParamDecorator((context: ExecutionContext) => {
  const request = context.switchToHttp().getRequest()

  return request.user
})
