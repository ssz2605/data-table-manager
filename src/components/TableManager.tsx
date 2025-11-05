'use client'  //
import React, { useMemo, useState } from 'react'
import {
  Box, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, TextField, Button, TablePagination, IconButton, Menu, MenuItem
} from '@mui/material'
import { useDispatch, useSelector } from 'react-redux'
import { RootState } from '../store'
import {
  selectTable, setSearch, setSort, setPage, setRowsPerPage,
  toggleColumnVisibility, addColumn, updateCell, addRows, removeRow
} from '../store/tableSlice'
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward'
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward'
import ManageColumnsModal from './ManageColumnsModal'
import ImportExport from './ImportExport'
import { nanoid } from 'nanoid'
import MoreVertIcon from '@mui/icons-material/MoreVert'

export default function TableManager() {
  const dispatch = useDispatch()
  const table = useSelector((s: RootState) => s.table)
  const { columns, rows, search, sortBy, page, rowsPerPage } = table
  const [columnsOpen, setColumnsOpen] = useState(false)
  const [editing, setEditing] = useState<{ id: string; key: string } | null>(null)
  const [editValue, setEditValue] = useState<any>('')
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const [menuRowId, setMenuRowId] = useState<string | null>(null)

  const visibleColumns = columns.filter(c => c.visible)

  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    let out = rows.filter(r =>
      visibleColumns.some(col =>
        String((r as any)[col.key] ?? '').toLowerCase().includes(q)
      )
    )
    if (sortBy) {
      out = out.slice().sort((a, b) => {
        const va = (a as any)[sortBy.key]
        const vb = (b as any)[sortBy.key]
        if (va == null) return 1
        if (vb == null) return -1
        if (typeof va === 'number' && typeof vb === 'number') {
          return sortBy.direction === 'asc' ? va - vb : vb - va
        }
        const sa = String(va).toLowerCase()
        const sb = String(vb).toLowerCase()
        return sortBy.direction === 'asc' ? sa.localeCompare(sb) : sb.localeCompare(sa)
      })
    }
    return out
  }, [rows, search, sortBy])

  const pageRows = filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)

  const handleSortClick = (key: string) => {
    if (sortBy?.key === key) {
      dispatch(setSort({ key, direction: sortBy.direction === 'asc' ? 'desc' : 'asc' }))
    } else {
      dispatch(setSort({ key, direction: 'asc' }))
    }
  }

  const startEdit = (id: string, key: string, val: any) => {
    setEditing({ id, key })
    setEditValue(val ?? '')
  }
  const saveEdit = () => {
    if (editing) dispatch(updateCell({ ...editing, value: editValue }))
    setEditing(null)
  }

  const onImportRows = (data: any[]) => {
    const normalized = data.map(r => ({ id: r.id ?? nanoid(), ...r }))
    dispatch(addRows(normalized))
  }

  return (
    <Box>
      <Box display="flex" gap={2} flexWrap="wrap" alignItems="center" mb={2}>
        <TextField size="small" label="Global Search" value={search} onChange={e=>dispatch(setSearch(e.target.value))} />
        <Button variant="outlined" onClick={()=>setColumnsOpen(true)}>Manage Columns</Button>
        <ImportExport rows={filtered} columns={columns} visibleColumns={visibleColumns} onImport={onImportRows} />
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              {visibleColumns.map(col => (
                <TableCell key={col.key} onClick={()=>handleSortClick(col.key)} style={{ cursor:'pointer' }}>
                  {col.label}
                  {sortBy?.key === col.key ? (sortBy.direction === 'asc' ? <ArrowUpwardIcon fontSize="small"/> : <ArrowDownwardIcon fontSize="small"/>) : null}
                </TableCell>
              ))}
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {pageRows.map(r => (
              <TableRow key={r.id}>
                {visibleColumns.map(c => {
                  const val = (r as any)[c.key]
                  const isEdit = editing?.id===r.id && editing?.key===c.key
                  return (
                    <TableCell key={c.key} onDoubleClick={()=>startEdit(r.id,c.key,val)}>
                      {isEdit ? (
                        <>
                          <input value={editValue} onChange={e=>setEditValue(e.target.value)} />
                          <Button size="small" onClick={saveEdit}>Save</Button>
                        </>
                      ) : String(val ?? '')}
                    </TableCell>
                  )
                })}
                <TableCell>
                  <IconButton size="small" onClick={()=>dispatch(removeRow(r.id))}>
                    <MoreVertIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <TablePagination
        component="div"
        count={filtered.length}
        page={page}
        onPageChange={(_,p)=>dispatch(setPage(p))}
        rowsPerPage={rowsPerPage}
        onRowsPerPageChange={e=>dispatch(setRowsPerPage(parseInt(e.target.value,10)))}
        rowsPerPageOptions={[5,10,25]}
      />

      <ManageColumnsModal open={columnsOpen} onClose={()=>setColumnsOpen(false)}
        columns={columns}
        onToggle={(k)=>dispatch(toggleColumnVisibility(k))}
        onAddColumn={(c)=>dispatch(addColumn(c))}
      />
    </Box>
  )
}
