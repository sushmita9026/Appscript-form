import { useEffect, useState } from "react"
import {
  Box,
  Paper,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Button,
  Grid,
  MenuItem, 
} from "@mui/material"
const API_URL = import.meta.env.VITE_API_URL;
const POST_URL = import.meta.env.VITE_POST_URL;

export default function SheetAppMUI() {
  const [data, setData] = useState([])
  const [formData, setFormData] = useState({
    Name: "",
    Email: "",
    Location: "",
    Date: "",
    Status: "",
  })
  const [updatingRow, setUpdatingRow] = useState(null) 

  //  GET API 
  useEffect(() => {
    fetch(API_URL)
      .then((res) => {
        if (!res.ok) throw new Error(`GET failed: ${res.status}`)
        return res.json()
      })
      .then((json) => setData(json))
      .catch((err) => console.error("[v0] GET Error:", err))
  }, [])

  //POST API 
  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      console.log("[v0] Submitting form data:", formData)

      const body = new URLSearchParams({
        Name: formData.Name,
        Email: formData.Email,
        Location: formData.Location,
        Date: formData.Date,
        Status: formData.Status,
      })

      const res = await fetch(POST_URL, {
        method: "POST",
        body, 
      })

      let ok = res.ok
      try {
        const json = await res.json()
        if (json?.ok === false) ok = false
      } catch {
      }

      if (!ok) throw new Error(`POST failed: ${res.status}`)

      alert("Submitted!")
      setData((prev) => [...prev, formData])
      setFormData({ Name: "", Email: "", Location: "", Date: "", Status: "" })
    } catch (error) {
      console.error("[v0] POST Error:", error)
      alert(`Error submitting the form: ${error?.message || "Unknown error"}`)
    }
  }

  const updateStatus = async (rowIndex, newStatus) => {
    try {
      setUpdatingRow(rowIndex)
      const rowNumber = rowIndex + 2 

      const body = new URLSearchParams({
        action: "updateStatus",
        row: String(rowNumber),
        Status: newStatus,
      })

      const res = await fetch(POST_URL, {
        method: "POST",
        body,
      })

      let ok = res.ok
      try {
        const json = await res.json()
        if (json?.ok === false) ok = false
      } catch {
      }
      if (!ok) throw new Error(`Update failed: ${res.status}`)

      setData((prev) => {
        const copy = [...prev]
        copy[rowIndex] = { ...copy[rowIndex], Status: newStatus }
        return copy
      })
    } catch (err) {
      console.error("[v0] Update Status Error:", err)
      alert("Failed to update status. Please try again.")
    } finally {
      setUpdatingRow(null)
    }
  }

  return (
    <Box sx={{ p: 4 }}>
      <Typography variant="h4" gutterBottom>
        📋 Demo Sheet Data
      </Typography>

      {/*  Display Table */}
      <TableContainer component={Paper} sx={{ mb: 4 }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Location</TableCell>
              <TableCell>Date</TableCell>
              <TableCell>Status</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {data.map((row, i) => (
              <TableRow key={i}>
                <TableCell>{row["Name "] || row.Name}</TableCell>
                <TableCell>{row.Email}</TableCell>
                <TableCell>{row.Location}</TableCell>
                <TableCell>{row.Date}</TableCell>
                <TableCell>
                  <TextField
                    select
                    fullWidth
                    value={row.Status || ""}
                    disabled={updatingRow === i}
                    onChange={(e) => updateStatus(i, e.target.value)}
                  >
                    {["Pending", "Completed"].map((option) => (
                      <MenuItem key={option} value={option}>
                        {option}
                      </MenuItem>
                    ))}
                    {row.Status && !["Pending", "Completed"].includes(row.Status) && (
                      <MenuItem value={row.Status}>{row.Status}</MenuItem>
                    )}
                  </TextField>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>
          Add New Entry
        </Typography>
        <Box component="form" onSubmit={handleSubmit}>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Name"
                fullWidth
                required
                value={formData.Name}
                onChange={(e) => setFormData({ ...formData, Name: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Email"
                type="email"
                fullWidth
                required
                value={formData.Email}
                onChange={(e) => setFormData({ ...formData, Email: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Location"
                fullWidth
                value={formData.Location}
                onChange={(e) => setFormData({ ...formData, Location: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Date"
                type="date"
                fullWidth
                InputLabelProps={{ shrink: true }}
                value={formData.Date}
                onChange={(e) => setFormData({ ...formData, Date: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Status"
                fullWidth
                value={formData.Status}
                onChange={(e) => setFormData({ ...formData, Status: e.target.value })}
              />
            </Grid>
            <Grid item xs={12}>
              <Button type="submit" variant="contained" color="primary">
                Submit
              </Button>
            </Grid>
          </Grid>
        </Box>
      </Paper>
    </Box>
  )
}

