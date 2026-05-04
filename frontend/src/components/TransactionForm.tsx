import { FC } from 'react';
import { Category } from '../types';
import { Paper, Typography, TextField, Button, Box, Select, MenuItem, FormControl, InputLabel, Grid } from '@mui/material';

interface Props {
  loading: boolean;
  categories: Category[];
  txnCategoryId: string;
  setTxnCategoryId: (v: string) => void;
  txnAmount: string;
  setTxnAmount: (v: string) => void;
  txnDate: string;
  setTxnDate: (v: string) => void;
  txnNote: string;
  setTxnNote: (v: string) => void;
  createTransaction: () => void;
}

export const TransactionForm: FC<Props> = ({
  loading, categories, txnCategoryId, setTxnCategoryId, txnAmount, setTxnAmount,
  txnDate, setTxnDate, txnNote, setTxnNote, createTransaction
}) => {
  return (
    <Paper elevation={3} sx={{ p: 2 }}>
      <Typography variant="h5" component="h2" gutterBottom>
        Add One-Time Transaction
      </Typography>
      <Box component="form" noValidate autoComplete="off">
        <Grid container spacing={2}>
          <Grid item xs={12}>
            <FormControl fullWidth>
              <InputLabel>Category</InputLabel>
              <Select
                value={txnCategoryId}
                label="Category"
                onChange={(e) => setTxnCategoryId(e.target.value)}
              >
                <MenuItem value="">
                  <em>Select category</em>
                </MenuItem>
                {categories.map((category) => (
                  <MenuItem key={category.id} value={String(category.id)}>
                    {category.name} ({category.category_type})
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Amount (INR)"
              value={txnAmount}
              onChange={(e) => setTxnAmount(e.target.value)}
              type="number"
              inputProps={{ min: "1", step: "0.01" }}
              variant="outlined"
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Transaction Date (optional)"
              value={txnDate}
              onChange={(e) => setTxnDate(e.target.value)}
              type="datetime-local"
              InputLabelProps={{ shrink: true }}
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Note (optional)"
              value={txnNote}
              onChange={(e) => setTxnNote(e.target.value)}
              variant="outlined"
            />
          </Grid>
          <Grid item xs={12}>
            <Button variant="contained" disabled={loading} onClick={createTransaction}>
              Save Transaction
            </Button>
          </Grid>
        </Grid>
      </Box>
    </Paper>
  );
};
