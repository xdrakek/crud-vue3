/**
 * Cliente API centralizado usando Axios
 * Maneja la configuración base, interceptores y manejo de errores
 */

import axios, { type AxiosInstance, type AxiosError, type InternalAxiosRequestConfig } from 'axios'
import type { ApiError } from '@/types'

const apiClient: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
})

// Interceptor de request - Para agregar tokens, headers personalizados, etc.
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // Aquí puedes agregar tokens de autenticación si los necesitas
    // const token = localStorage.getItem('auth_token')
    // if (token && config.headers) {
    //   config.headers.Authorization = `Bearer ${token}`
    // }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Interceptor de response - Para manejo centralizado de errores
apiClient.interceptors.response.use(
  (response) => {
    return response
  },
  (error: AxiosError) => {
    const apiError: ApiError = {
      message: 'Ocurrió un error inesperado',
      status: error.response?.status || 500
    }

    if (error.response) {
      // El servidor respondió con un código de estado fuera del rango 2xx
      const data = error.response.data as any
      apiError.message = data?.message || error.message
      apiError.code = data?.code
      apiError.errors = data?.errors
      apiError.status = error.response.status

      // Manejo específico de códigos de estado
      switch (error.response.status) {
        case 401:
          // No autorizado - redirigir al login si es necesario
          console.error('No autorizado:', apiError.message)
          break
        case 403:
          console.error('Acceso prohibido:', apiError.message)
          break
        case 404:
          console.error('Recurso no encontrado:', apiError.message)
          break
        case 422:
          console.error('Error de validación:', apiError.errors)
          break
        case 500:
          console.error('Error del servidor:', apiError.message)
          break
      }
    } else if (error.request) {
      // La petición fue hecha pero no se recibió respuesta
      apiError.message = 'No se pudo conectar con el servidor'
      console.error('Error de conexión:', error.request)
    } else {
      // Algo pasó al configurar la petición
      apiError.message = error.message
      console.error('Error:', error.message)
    }

    return Promise.reject(apiError)
  }
)

export default apiClient
