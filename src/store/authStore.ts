import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { authApi, User, RegisterData } from '@/lib/api'

interface AuthState {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null
  login: (email: string, password: string) => Promise<void>
  register: (data: RegisterData) => Promise<void>
  logout: () => Promise<void>
  checkAuth: () => Promise<void>
  clearError: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null, isAuthenticated: false, isLoading: false, error: null,
      login: async (email: string, password: string) => {
        set({ isLoading: true, error: null })
        try { const { user } = await authApi.login(email, password); set({ user, isAuthenticated: true, isLoading: false }) }
        catch (error) { set({ error: error instanceof Error ? error.message : 'Login failed', isLoading: false }); throw error }
      },
      register: async (data: RegisterData) => {
        set({ isLoading: true, error: null })
        try { const { user } = await authApi.register(data); set({ user, isAuthenticated: true, isLoading: false }) }
        catch (error) { set({ error: error instanceof Error ? error.message : 'Registration failed', isLoading: false }); throw error }
      },
      logout: async () => { try { await authApi.logout() } catch {} finally { set({ user: null, isAuthenticated: false }) } },
      checkAuth: async () => { set({ isLoading: true }); try { const user = await authApi.me(); set({ user, isAuthenticated: true, isLoading: false }) } catch { set({ user: null, isAuthenticated: false, isLoading: false }) } },
      clearError: () => set({ error: null }),
    }),
    { name: 'auth-storage', partialize: (state) => ({ isAuthenticated: state.isAuthenticated }) }
  )
)
