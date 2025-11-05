import React, { useState } from 'react'
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, Box, FormControlLabel, Checkbox } from '@mui/material'
import type { Column } from '../store/tableSlice'

export default function ManageColumnsModal({
  open, onClose, columns, onToggle, onAddColumn
}: {
  open: boolean
  onClose: ()=>void
  columns: Column[]
  onToggle: (key:string)=>void
  onAddColumn: (c:{key:string;label:string})=>void
}) {
  const [newKey,setNewKey]=useState('')
  const [newLabel,setNewLabel]=useState('')
  const add=()=>{ if(newKey&&newLabel){onAddColumn({key:newKey,label:newLabel});setNewKey('');setNewLabel('')}}

  return(
  <Dialog open={open} onClose={onClose}>
    <DialogTitle>Manage Columns</DialogTitle>
    <DialogContent>
      {columns.map(c=>(
        <FormControlLabel key={c.key}
          control={<Checkbox checked={c.visible} onChange={()=>onToggle(c.key)} />}
          label={`${c.label} (${c.key})`} />
      ))}
      <Box mt={2} display="flex" gap={1}>
        <TextField size="small" label="Label" value={newLabel} onChange={e=>setNewLabel(e.target.value)} />
        <TextField size="small" label="Key" value={newKey} onChange={e=>setNewKey(e.target.value)} />
        <Button variant="contained" onClick={add}>Add</Button>
      </Box>
    </DialogContent>
    <DialogActions><Button onClick={onClose}>Close</Button></DialogActions>
  </Dialog>)
}
