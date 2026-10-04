import { HttpService } from '@nestjs/axios';
import { Injectable, Logger } from '@nestjs/common';
import { serviceConfig } from '../config/gateway-config';
import { firstValueFrom } from 'rxjs';
import type { UserInfo } from '../@types';

type HttpMethod = 'get' | 'post' | 'put' | 'patch' | 'delete'

@Injectable()
export class ProxyService {
  private readonly logger = new Logger(ProxyService.name)

  constructor(private readonly httpService: HttpService) {}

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

    try {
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
    } catch (error) {
      this.logger.log(`Error proxing ${method} request to ${serviceName}: ${url}`)
      throw error
    }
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
