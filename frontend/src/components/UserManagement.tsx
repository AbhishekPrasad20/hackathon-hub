import { FC } from 'react';
import { Paper, Typography, TextField, Button, Box, Select, MenuItem, FormControl, InputLabel, Grid } from '@mui/material';

interface Props {
  loading: boolean;
  userId: string;
  setUserId: (v: string) => void;
  newUserEmail: string;
  setNewUserEmail: (v: string) => void;
  newUserName: string;
  setNewUserName: (v: string) => void;
  newCategoryName: string;
  setNewCategoryName: (v: string) => void;
  newCategoryType: string;
  setNewCategoryType: (v: string) => void;
  createUser: () => void;
  bootstrapUser: () => void;
  createCategory: () => void;
  loadReferenceData: () => void;
}

export const UserManagement: FC<Props> = ({
  loading, userId, setUserId, newUserEmail, setNewUserEmail, newUserName, setNewUserName,
  newCategoryName, setNewCategoryName, newCategoryType, setNewCategoryType,
  createUser, bootstrapUser, createCategory, loadReferenceData
}) => {
  return (
    <Paper elevation={3} sx={{ p: 2 }}>
      <Typography variant="h5" component="h2" gutterBottom>
        Real Data Setup
      </Typography>
      <Box component="form" noValidate autoComplete="off">
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="User Email"
              value={newUserEmail}
              onChange={(e) => setNewUserEmail(e.target.value)}
              placeholder="student@iiita.ac.in"
              variant="outlined"
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Full Name"
              value={newUserName}
              onChange={(e) => setNewUserName(e.target.value)}
              placeholder="Your Name"
              variant="outlined"
            />
          </Grid>
          <Grid item xs={12}>
            <Button variant="contained" disabled={loading} onClick={createUser}>
              Create or Update User
            </Button>
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Selected User UUID"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              placeholder="Paste existing user UUID"
              variant="outlined"
              sx={{ mt: 2 }}
            />
          </Grid>
          <Grid item xs={12}>
            <Button variant="contained" disabled={loading} onClick={bootstrapUser}>
              Quick Setup Defaults
            </Button>
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Category Name"
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              placeholder="Food / Salary / Rent"
              variant="outlined"
              sx={{ mt: 2 }}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <FormControl fullWidth sx={{ mt: 2 }}>
              <InputLabel>Category Type</InputLabel>
              <Select
                value={newCategoryType}
                label="Category Type"
                onChange={(e) => setNewCategoryType(e.target.value)}
              >
                <MenuItem value="EXPENSE">EXPENSE</MenuItem>
                <MenuItem value="INCOME">INCOME</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12}>
            <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
              <Button variant="contained" disabled={loading} onClick={createCategory}>
                Add Category
              </Button>
              <Button variant="outlined" disabled={loading} onClick={() => loadReferenceData()}>
                Refresh Lists
              </Button>
            </Box>
          </Grid>
        </Grid>
      </Box>
    </Paper>
  );
};
