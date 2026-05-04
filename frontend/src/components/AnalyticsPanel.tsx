import { FC } from 'react';
import { SummaryRow, ZScoreRow } from '../types';
import {
  Paper, Typography, TextField, Button, Box, Grid, Chip,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow
} from '@mui/material';
import { styled } from '@mui/material/styles';

const money = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const ZScoreChip = styled(Chip, {
  shouldForwardProp: (prop) => prop !== 'score',
})<{ score: number }>(({ theme, score }) => {
  let color: 'success' | 'warning' | 'error' | 'default' = 'default';
  if (score >= 2.5 || score <= -2.5) color = 'error';
  else if (score >= 1.5 || score <= -1.5) color = 'warning';
  else if (score !== 0) color = 'success';

  return {
    color: color !== 'default' ? theme.palette[color].light : undefined,
    backgroundColor: color !== 'default' ? `${theme.palette[color].main}33` : undefined,
  };
});


interface Props {
  loading: boolean;
  userId: string;
  setUserId: (v: string) => void;
  fetchZScore: () => void;
  fetchSummary: () => void;
  zRows: ZScoreRow[];
  summaryRows: SummaryRow[];
}

export const AnalyticsPanel: FC<Props> = ({
  loading, userId, setUserId, fetchZScore, fetchSummary, zRows, summaryRows
}) => {
  return (
    <Grid container spacing={2}>
      <Grid item xs={12}>
        <Paper elevation={3} sx={{ p: 2 }}>
          <Typography variant="h5" component="h2" gutterBottom>
            Analytics Console
          </Typography>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm>
              <TextField
                fullWidth
                label="User UUID"
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                variant="outlined"
              />
            </Grid>
            <Grid item xs={12} sm="auto">
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button variant="contained" disabled={loading} onClick={fetchZScore}>Fetch Z-Score</Button>
                <Button variant="contained" disabled={loading} onClick={fetchSummary}>Fetch Monthly Summary</Button>
              </Box>
            </Grid>
          </Grid>
        </Paper>
      </Grid>

      <Grid item xs={12} md={6}>
        <Paper elevation={3} sx={{ p: 2, height: '100%' }}>
          <Typography variant="h6" component="h3" gutterBottom>Z-Score Transactions</Typography>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Date</TableCell>
                  <TableCell align="right">Amount</TableCell>
                  <TableCell align="right">Rolling Avg</TableCell>
                  <TableCell align="center">Z-Score</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {zRows.slice(0, 20).map((row) => (
                  <TableRow key={row.id} hover>
                    <TableCell>{new Date(row.txn_date).toLocaleDateString()}</TableCell>
                    <TableCell align="right">{money.format(Number(row.amount || 0))}</TableCell>
                    <TableCell align="right">{money.format(Number(row.rolling_avg || 0))}</TableCell>
                    <TableCell align="center">
                      <ZScoreChip label={Number(row.z_score || 0).toFixed(2)} score={Number(row.z_score || 0)} size="small" />
                    </TableCell>
                  </TableRow>
                ))}
                {zRows.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={4}>No rows loaded yet.</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      </Grid>

      <Grid item xs={12} md={6}>
        <Paper elevation={3} sx={{ p: 2, height: '100%' }}>
          <Typography variant="h6" component="h3" gutterBottom>Monthly Spending Summary</Typography>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Month</TableCell>
                  <TableCell align="right">Total Spending</TableCell>
                  <TableCell align="center">Transactions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {summaryRows.map((row) => (
                  <TableRow key={`${row.user_id}-${row.month_start}`} hover>
                    <TableCell>{new Date(row.month_start).toLocaleDateString()}</TableCell>
                    <TableCell align="right">{money.format(Number(row.total_spending || 0))}</TableCell>
                    <TableCell align="center">{row.transaction_count}</TableCell>
                  </TableRow>
                ))}
                {summaryRows.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={3}>No monthly summary loaded yet.</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      </Grid>
    </Grid>
  );
};
