import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import type { RootState } from './index'

export type Row = {
  id: string
  name?: string
  email?: string
  age?: number | string
  role?: string
  [key: string]: any
}

export type Column = {
  key: string
  label: string
  visible: boolean
}

type TableState = {
  rows: Row[]
  columns: Column[]
  search: string
  sortBy?: { key: string; direction: 'asc' | 'desc' } | null
  page: number
  rowsPerPage: number
}

const DEFAULT_COLUMNS: Column[] = [
  { key: 'name', label: 'Name', visible: true },
  { key: 'email', label: 'Email', visible: true },
  { key: 'age', label: 'Age', visible: true },
  { key: 'role', label: 'Role', visible: true },
]

const loadColumns = (): Column[] => {
  try {
    const raw = localStorage.getItem('dt_columns')
    if (raw) return JSON.parse(raw)
  } catch {}
  return DEFAULT_COLUMNS
}

const initialState: TableState = {
  rows: [
    { id: '1', name: 'Alice', email: 'alice@example.com', age: 28, role: 'Admin' },
    { id: '2', name: 'Bob', email: 'bob@example.com', age: 32, role: 'User' },
    { id: '3', name: 'Carol', email: 'carol@example.com', age: 24, role: 'Designer' },
  ],
  columns: typeof window !== 'undefined' ? loadColumns() : DEFAULT_COLUMNS,
  search: '',
  sortBy: null,
  page: 0,
  rowsPerPage: 10
}

const tableSlice = createSlice({
  name: 'table',
  initialState,
  reducers: {
    addRows(state, action: PayloadAction<Row[]>) {
      state.rows = [...state.rows, ...action.payload]
    },
    updateCell(state, action: PayloadAction<{ id: string; key: string; value: any }>) {
      const { id, key, value } = action.payload
      const r = state.rows.find((x) => x.id === id)
      if (r) (r as any)[key] = value
    },
    removeRow(state, action: PayloadAction<string>) {
      state.rows = state.rows.filter(r => r.id !== action.payload)
    },
    setSearch(state, action: PayloadAction<string>) {
      state.search = action.payload
      state.page = 0
    },
    setSort(state, action: PayloadAction<{ key: string; direction: 'asc' | 'desc' } | null>) {
      state.sortBy = action.payload
    },
    setPage(state, action: PayloadAction<number>) {
      state.page = action.payload
    },
    setRowsPerPage(state, action: PayloadAction<number>) {
      state.rowsPerPage = action.payload
      state.page = 0
    },
    addColumn(state, action: PayloadAction<{ key: string; label: string }>) {
      const exists = state.columns.find((c) => c.key === action.payload.key)
      if (!exists) {
        state.columns.push({ ...action.payload, visible: true })
        localStorage.setItem('dt_columns', JSON.stringify(state.columns))
      }
    },
    toggleColumnVisibility(state, action: PayloadAction<string>) {
      const col = state.columns.find((c) => c.key === action.payload)
      if (col) {
        col.visible = !col.visible
        localStorage.setItem('dt_columns', JSON.stringify(state.columns))
      }
    },
  }
})

export const {
  addRows, updateCell, removeRow, setSearch, setSort, setPage, setRowsPerPage,
  addColumn, toggleColumnVisibility
} = tableSlice.actions

export const selectTable = (state: RootState) => state.table

export default tableSlice.reducer
