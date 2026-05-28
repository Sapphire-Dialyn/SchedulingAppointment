import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface AdminState {
  selectedEntity: string; // 'doctors' | 'hospitals' | 'appointments' | 'users' | 'specialties'
  currentPage: number;
  itemsPerPage: number;
  searchTerm: string;
  filters: {
    status?: string;
    role?: string;
    specialty?: string;
    hospital?: string;
    dateRange?: {
      start: string;
      end: string;
    };
  };
  selectedItems: number[];
  isCreateModalOpen: boolean;
  isEditModalOpen: boolean;
  isDeleteModalOpen: boolean;
  editingItem: any | null;
  deletingItemId: number | null;
  sidebarCollapsed: boolean;
}

const initialState: AdminState = {
  selectedEntity: 'dashboard',
  currentPage: 1,
  itemsPerPage: 10,
  searchTerm: '',
  filters: {},
  selectedItems: [],
  isCreateModalOpen: false,
  isEditModalOpen: false,
  isDeleteModalOpen: false,
  editingItem: null,
  deletingItemId: null,
  sidebarCollapsed: false,
};

const adminSlice = createSlice({
  name: 'admin',
  initialState,
  reducers: {
    setSelectedEntity(state, action: PayloadAction<string>) {
      state.selectedEntity = action.payload;
      state.currentPage = 1; // Reset to first page when switching entities
      state.searchTerm = ''; // Clear search
      state.filters = {}; // Clear filters
      state.selectedItems = []; // Clear selections
    },

    setCurrentPage(state, action: PayloadAction<number>) {
      state.currentPage = action.payload;
    },

    setItemsPerPage(state, action: PayloadAction<number>) {
      state.itemsPerPage = action.payload;
      state.currentPage = 1; // Reset to first page when changing items per page
    },

    setSearchTerm(state, action: PayloadAction<string>) {
      state.searchTerm = action.payload;
      state.currentPage = 1; // Reset to first page when searching
    },

    setFilters(state, action: PayloadAction<AdminState['filters']>) {
      state.filters = { ...state.filters, ...action.payload };
      state.currentPage = 1; // Reset to first page when filtering
    },

    clearFilters(state) {
      state.filters = {};
      state.currentPage = 1;
    },

    setSelectedItems(state, action: PayloadAction<number[]>) {
      state.selectedItems = action.payload;
    },

    toggleItemSelection(state, action: PayloadAction<number>) {
      const itemId = action.payload;
      const index = state.selectedItems.indexOf(itemId);
      if (index > -1) {
        state.selectedItems.splice(index, 1);
      } else {
        state.selectedItems.push(itemId);
      }
    },

    selectAllItems(state, action: PayloadAction<number[]>) {
      state.selectedItems = action.payload;
    },

    clearSelection(state) {
      state.selectedItems = [];
    },

    // Modal management
    openCreateModal(state) {
      state.isCreateModalOpen = true;
    },

    closeCreateModal(state) {
      state.isCreateModalOpen = false;
    },

    openEditModal(state, action: PayloadAction<any>) {
      state.isEditModalOpen = true;
      state.editingItem = action.payload;
    },

    closeEditModal(state) {
      state.isEditModalOpen = false;
      state.editingItem = null;
    },

    openDeleteModal(state, action: PayloadAction<number>) {
      state.isDeleteModalOpen = true;
      state.deletingItemId = action.payload;
    },

    closeDeleteModal(state) {
      state.isDeleteModalOpen = false;
      state.deletingItemId = null;
    },

    toggleSidebar(state) {
      state.sidebarCollapsed = !state.sidebarCollapsed;
    },

    setSidebarCollapsed(state, action: PayloadAction<boolean>) {
      state.sidebarCollapsed = action.payload;
    },

    // Reset all state
    resetAdminState() {
      return initialState;
    },
  },
});

export const {
  setSelectedEntity,
  setCurrentPage,
  setItemsPerPage,
  setSearchTerm,
  setFilters,
  clearFilters,
  setSelectedItems,
  toggleItemSelection,
  selectAllItems,
  clearSelection,
  openCreateModal,
  closeCreateModal,
  openEditModal,
  closeEditModal,
  openDeleteModal,
  closeDeleteModal,
  toggleSidebar,
  setSidebarCollapsed,
  resetAdminState,
} = adminSlice.actions;

export default adminSlice.reducer; 