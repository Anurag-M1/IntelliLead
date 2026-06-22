import { create } from "zustand";

interface AppState {
  sidebarOpen: boolean;
  sidebarCollapsed: boolean;
  searchOpen: boolean;
  searchQuery: string;
  activeOrg: string;
  notifications: number;
  toggleSidebar: () => void;
  toggleSidebarCollapse: () => void;
  setSearchOpen: (open: boolean) => void;
  setSearchQuery: (query: string) => void;
  setActiveOrg: (org: string) => void;
  setSidebarOpen: (open: boolean) => void;
}

export const useAppStore = create<AppState>((set) => ({
  sidebarOpen: false,
  sidebarCollapsed: false,
  searchOpen: false,
  searchQuery: "",
  activeOrg: "Department of Transport",
  notifications: 3,
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  toggleSidebarCollapse: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
  setSearchOpen: (open) => set({ searchOpen: open }),
  setSearchQuery: (query) => set({ searchQuery: query }),
  setActiveOrg: (org) => set({ activeOrg: org }),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
}));
