import { HttpService } from '@nestjs/axios';
import { Injectable, Logger } from '@nestjs/common';
import { serviceConfig } from '../config/gateway-config';
import { firstValueFrom } from 'rxjs';
import type { UserInfo } from '../@types';
import { CircuitBreakerService } from '../common/circuit-breaker/circuit-breaker.service';

type HttpMethod = 'get' | 'post' | 'put' | 'patch' | 'delete'

@Injectable()
export class ProxyService {
  private readonly logger = new Logger(ProxyService.name)

  constructor(
    private readonly httpService: HttpService,
    private readonly circuitBreakerService: CircuitBreakerService,
  ) {}

  async proxyRequest(
    serviceName: keyof typeof serviceConfig,
    method: string,
    path: string,
    body?: unknown,
    headers?: Record<string, string>,
    userInfo?: UserInfo
  ) {
    const service = serviceConfig[serviceName]
    const url = `${service.url}${path}`

    this.logger.log(`Proxing ${method} request to ${serviceName}: ${url}`)

    this.circuitBreakerService.executeWithCircuitBreaker(
      `proxy - {serviceName}`,
      async () => {
        const enhancedHeader = {
          ...headers,
          'x-user-id': userInfo?.userId,
          'x-user-email': userInfo?.email,
          'x-user-role': userInfo?.role,
        }

        const response = await firstValueFrom(
          this.httpService.request({
            method: method.toLowerCase() as HttpMethod,
            url,
            headers: enhancedHeader,
            timeout: service.timeout,
          })
        )

        return response
      },
      () => {
       throw new Error(`${serviceName} service is temporarily unavaible`)
      },
      { failureThreshould: 3, timeout: 30000, resetTimeout: 30000 }
    )
  }

  async getServiceHealth(serviceName: keyof typeof serviceConfig) {
    try {
      const service = serviceConfig[serviceName]
      const response = await firstValueFrom(
        this.httpService.get(`${service.url}/health`, { timeout: 3000 })
      )

      return { status: 'healthy', data: response.data }
    } catch (error: any) {
      return { status: 'unhealthy', error: error.message }
    }
  }
}
