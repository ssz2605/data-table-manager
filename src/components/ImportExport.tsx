'use client'

import React, { useRef } from 'react'
import { Button } from '@mui/material'
import Papa from 'papaparse'
import { saveAs } from 'file-saver'
import type { Column } from '../store/tableSlice'

interface ImportExportProps {
  rows: any[]
  columns: Column[]                
  visibleColumns: Column[]
  onImport: (rows: any[]) => void
}

export default function ImportExport({
  rows, columns, visibleColumns, onImport
}: ImportExportProps) {
  const ref = useRef<HTMLInputElement | null>(null)

  const exportCsv = () => {
    const keys = visibleColumns.map(c => c.key)
    const data = rows.map(r => {
      const o: any = {}
      keys.forEach(k => (o[k] = r[k]))
      return o
    })
    const csv = Papa.unparse(data)
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    saveAs(blob, 'export.csv')
  }

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (!f) return
    Papa.parse(f, {
      header: true,
      skipEmptyLines: true,
      complete: (r: Papa.ParseResult<any>) => onImport(r.data as any[])
    })
    e.target.value = ''
  }

  return (
    <>
      <input
        ref={ref as any}
        type="file"
        accept=".csv"
        style={{ display: 'none' }}
        onChange={handleFile}
      />
      <Button variant="outlined" onClick={() => ref.current?.click()}>
        Import CSV
      </Button>
      <Button variant="contained" onClick={exportCsv}>
        Export CSV
      </Button>
    </>
  )
}
