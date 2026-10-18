const circuitBreakerState = {
  CLOSED: 'CLOSED',
  OPEN: 'OPEN',
  HALF_OPEN: 'HALF_OPEN'
} as const

type CircuitBreakerStateType = typeof circuitBreakerState[keyof typeof circuitBreakerState]

export interface CircuitBreakerOptions {
  // numero maximo de falhas consecutivas entre o disjuntor(circuit-breaker)
  // abrir \ mudar para o estado open
  failureThreshould: number
  // tempo de uma chamada individual de service deve esperar antes de ser considerado uma falha
  timeout: number
  // a duracao que disjuntor(circuit-breaker) deve permanecer antes de tentar mudar
  // para o half-open de depois para o closed
  resetTimeout: number
}

export interface CircuitBreakerState {
  state: CircuitBreakerStateType
  // contador de falhas consecutivas desde de a ultima redefinicao||success
  failureCount: number
  // data e hora da ultima falha registrada
  lastFailureTime: number
  // tempo de quando pode ser a proxima tentativa de half-open pode ocorrer
  nextAttemptTime: number
}

export interface CircuitBreakerResult<T> {
  success: boolean
  data?: T
  error?: Error
  fromCache?: boolean
}