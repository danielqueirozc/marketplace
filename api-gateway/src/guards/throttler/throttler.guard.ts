import { Injectable } from '@nestjs/common';
import { ThrottlerException, ThrottlerGuard, type ThrottlerRequest } from '@nestjs/throttler';

@Injectable()
export class CustomThrottlerGuard extends ThrottlerGuard {
  protected async getTracker(req: Record<string, any>): Promise<string> {
    return `${req.ip}-${req.headers['user-agent']}`
  }

  protected async handleRequest(requestProps: ThrottlerRequest): Promise<boolean> {
    // getRequestResponse: vem do ThrottlerGuard
    const { context, ttl, limit } = requestProps
    const { req, res } = this.getRequestResponse(context) // || context.switchToHttp().getRequest()
    const throttles = this.reflector.get('throttle', context.getHandler())
    const throttlerName = throttles ? Object.keys(throttles)[0] : 'default'
    const tracker = await this.getTracker(req)
    const key = this.generateKey(context, tracker, throttlerName)
    
    const totalHits = await this.storageService.increment(
      key, ttl, limit, 1, throttlerName
    )

    if (Number(totalHits) > limit) {
      res.setHeader('Retry-after', Math.round(ttl / 1000))
      throw new ThrottlerException()
    }

    res.setHeader(`${this.headerPrefix}-limit`, limit)
    res.setHeader(`${this.headerPrefix}-Remaining`, limit - Number(totalHits))
    res.setHeader(`${this.headerPrefix}-Reset`, Math.round(ttl / 10))

    return true
  }
}


// total hits = numero atual de req