import { Injectable, Logger } from "@nestjs/common";
import type { CircuitBreakerOptions, CircuitBreakerState } from "./circuit-breaker.interface";

@Injectable()
export class CircuitBreakerService {
  private readonly logger = new Logger('CircuitBreaker')
  // armazena o estado atual de cada circuit-breaker
  // string do map: identificar unico do service protegido
  private readonly circuits = new Map<string, CircuitBreakerState>()
  private readonly defaultOptions: CircuitBreakerOptions = {
    failureThreshould: 5,
    timeout: 60000,
    resetTimeout: 30000,
  }

  private getOrCreateCircuit(key: string, options: CircuitBreakerOptions): CircuitBreakerState {
    if (!this.circuits.has(key)) {
      this.circuits.set(key, {
        state: 'CLOSED',
        failureCount: 0,
        lastFailureTime: 0,
        nextAttemptTime: Date.now() + options.timeout,
      })
    }

    return this.circuits.get(key)!
  }

  private onSuccess(key: string, circuit: CircuitBreakerState): void {
    circuit.failureCount = 0
    circuit.state = 'CLOSED'
    
    this.logger.debug(`Circuit breaker SUCCESS for ${key}, state: CLOSED`)
  }

  private onFailure(key: string, circuit: CircuitBreakerState, options: CircuitBreakerOptions): void {
    circuit.failureCount++
    circuit.lastFailureTime = Date.now()

    // failureThreshould = numero maximo de falhas até mudar para o state 'OPEN'
    if (circuit.failureCount >= options.failureThreshould) {
      circuit.state = 'OPEN'

      // resetTimeout = trasicao de open para half-open e closed
      // nextAttemptTime: // tempo de quando pode ser a proxima tentativa de half-open pode ocorrer
      //  circuit.nextAttemptTime = Date.now() + options.resetTimeout: agora + 30s
      circuit.nextAttemptTime = Date.now() + options.resetTimeout

      this.logger.warn(`Circuit breaker OPENED for ${key} after ${circuit.failureCount} failures`)
    }
    
  }

  async executeWithCircuitBreaker<T>(
    key: string,
    operation: () => Promise<T>,
    fallback?: () => Promise<T>,
    options: CircuitBreakerOptions = this.defaultOptions
  ): Promise<T> {
    const config = { ...this.defaultOptions, ...options }
    const circuit = this.getOrCreateCircuit(key, config)

    if (circuit.state === 'OPEN') {
      if (Date.now() < circuit.nextAttemptTime) {
        this.logger.warn(`Circuit breaker OPEN for ${key}, using fallback`)

        if (fallback) await fallback()

        throw new Error('Circuit breaker OPEN')

      } else {
        circuit.state = 'HALF_OPEN'
        
        this.logger.warn(`Circuit breaker HALF_OPEN for ${key}, using fallback`)
      }
    }

    try {
      const result = await operation()
      this.onSuccess(key, circuit)
      return result

    } catch (error) {
      this.onFailure(key, circuit, options)
      this.logger.error(`Circuit breaker failure for ${key}:`, error)
      
      if (fallback) {
        this.logger.log(`Using fallback for ${key}`)
        return await fallback()
      }

      throw error
    }
  }

  getCircuitState(key: string): CircuitBreakerState | undefined {
    return this.circuits.get(key)
  }

  getAllCircuits(): Map<string, CircuitBreakerState> {
    return new Map(this.circuits)
  }

  resetCircuit(key: string) {
    this.logger.log(`Circuit breaker RESET for ${key}`)

    return this.circuits.delete(key)
  }
}