import type { InitResponse } from '../types/login'

export function isInitEnvelope(
  value: InitResponse | { data?: InitResponse },
): value is { data?: InitResponse } {
  return 'data' in value
}

export function readLocationSearchParam(name: string) {
  return new URLSearchParams(window.location.search).get(name)
}
