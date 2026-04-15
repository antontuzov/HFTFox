import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface UserState {
  // Wallet
  walletAddress: string | null
  walletConnected: boolean
  
  // UI preferences
  theme: 'light' | 'dark'
  dashboardLayout: any[] | null
  
  // Actions
  setWallet: (address: string | null) => void
  setTheme: (theme: 'light' | 'dark') => void
  setDashboardLayout: (layout: any[]) => void
}

export const useUserStore = create<UserState>()(
  persist(
    (set) => ({
      walletAddress: null,
      walletConnected: false,
      theme: 'light',
      dashboardLayout: null,

      setWallet: (address: string | null) => {
        set({
          walletAddress: address,
          walletConnected: address !== null,
        })
      },

      setTheme: (theme: 'light' | 'dark') => {
        set({ theme })
        // Apply theme to document
        if (theme === 'dark') {
          document.documentElement.classList.add('dark')
        } else {
          document.documentElement.classList.remove('dark')
        }
      },

      setDashboardLayout: (layout: any[]) => {
        set({ dashboardLayout: layout })
      },
    }),
    {
      name: 'hftfox-user-storage',
      partialize: (state) => ({
        theme: state.theme,
        dashboardLayout: state.dashboardLayout,
      }),
    }
  )
)

export default useUserStore
