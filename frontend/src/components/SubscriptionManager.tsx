import { FC } from 'react';
import { Category, Subscription } from '../types';
import {
  Paper, Typography, TextField, Button, Box, Select, MenuItem, FormControl, InputLabel, Grid,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Checkbox, FormControlLabel
} from '@mui/material';

const money = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

interface Props {
  loading: boolean;
  categories: Category[];
  subscriptions: Subscription[];
  // Create Sub
  subCategoryId: string; setSubCategoryId: (v: string) => void;
  subAmount: string; setSubAmount: (v: string) => void;
  subProviderName: string; setSubProviderName: (v: string) => void;
  subPlanName: string; setSubPlanName: (v: string) => void;
  subStatus: string; setSubStatus: (v: string) => void;
  subTrialEndDate: string; setSubTrialEndDate: (v: string) => void;
  subNextBillingDate: string; setSubNextBillingDate: (v: string) => void;
  subBillingCycle: string; setSubBillingCycle: (v: string) => void;
  subAutoKill: boolean; setSubAutoKill: (v: boolean) => void;
  createSubscription: () => void;
  // Manage Sub
  subscriptionId: string; setSubscriptionId: (v: string) => void;
  status: string; setStatus: (v: string) => void;
  updateSubscriptionStatus: () => void;
}

export const SubscriptionManager: FC<Props> = ({
  loading, categories, subscriptions,
  subCategoryId, setSubCategoryId, subAmount, setSubAmount, subProviderName, setSubProviderName,
  subPlanName, setSubPlanName, subStatus, setSubStatus, subTrialEndDate, setSubTrialEndDate,
  subNextBillingDate, setSubNextBillingDate, subBillingCycle, setSubBillingCycle,
  subAutoKill, setSubAutoKill, createSubscription,
  subscriptionId, setSubscriptionId, status, setStatus, updateSubscriptionStatus
}) => {
  return (
    <Grid container spacing={2}>
      <Grid item xs={12} md={6}>
        <Paper elevation={3} sx={{ p: 2, height: '100%' }}>
          <Typography variant="h5" component="h2" gutterBottom>
            Add Subscription
          </Typography>
          <Box component="form" noValidate autoComplete="off">
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <FormControl fullWidth>
                  <InputLabel>Category</InputLabel>
                  <Select value={subCategoryId} label="Category" onChange={(e) => setSubCategoryId(e.target.value)}>
                    <MenuItem value=""><em>Select category</em></MenuItem>
                    {categories.map((category) => (
                      <MenuItem key={category.id} value={String(category.id)}>{category.name} ({category.category_type})</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}><TextField fullWidth label="Amount (INR)" value={subAmount} onChange={(e) => setSubAmount(e.target.value)} type="number" /></Grid>
              <Grid item xs={12} sm={6}><TextField fullWidth label="Provider Name" value={subProviderName} onChange={(e) => setSubProviderName(e.target.value)} /></Grid>
              <Grid item xs={12} sm={6}><TextField fullWidth label="Plan Name" value={subPlanName} onChange={(e) => setSubPlanName(e.target.value)} /></Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Status</InputLabel>
                  <Select value={subStatus} label="Status" onChange={(e) => setSubStatus(e.target.value)}>
                    <MenuItem value="TRIAL">TRIAL</MenuItem>
                    <MenuItem value="ACTIVE">ACTIVE</MenuItem>
                    <MenuItem value="PAUSED">PAUSED</MenuItem>
                    <MenuItem value="CANCELLED">CANCELLED</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}><TextField fullWidth label="Trial End Date" value={subTrialEndDate} onChange={(e) => setSubTrialEndDate(e.target.value)} type="date" InputLabelProps={{ shrink: true }} /></Grid>
              <Grid item xs={12} sm={6}><TextField fullWidth label="Next Billing Date" value={subNextBillingDate} onChange={(e) => setSubNextBillingDate(e.target.value)} type="date" InputLabelProps={{ shrink: true }} /></Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Billing Cycle</InputLabel>
                  <Select value={subBillingCycle} label="Billing Cycle" onChange={(e) => setSubBillingCycle(e.target.value)}>
                    <MenuItem value="MONTHLY">MONTHLY</MenuItem>
                    <MenuItem value="YEARLY">YEARLY</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControlLabel control={<Checkbox checked={subAutoKill} onChange={(e) => setSubAutoKill(e.target.checked)} />} label="Auto Kill" />
              </Grid>
              <Grid item xs={12}>
                <Button variant="contained" disabled={loading} onClick={createSubscription}>Save Subscription</Button>
              </Grid>
            </Grid>
          </Box>
        </Paper>
      </Grid>
      <Grid item xs={12} md={6}>
        <Grid container direction="column" spacing={2}>
          <Grid item>
            <Paper elevation={3} sx={{ p: 2 }}>
              <Typography variant="h6" component="h3" gutterBottom>Manual Status Override</Typography>
              <Grid container spacing={2}>
                <Grid item xs={12}><TextField fullWidth label="Subscription Transaction UUID" value={subscriptionId} onChange={(e) => setSubscriptionId(e.target.value)} /></Grid>
                <Grid item xs={12}>
                  <FormControl fullWidth>
                    <InputLabel>Status</InputLabel>
                    <Select value={status} label="Status" onChange={(e) => setStatus(e.target.value)}>
                      <MenuItem value="TRIAL">TRIAL</MenuItem>
                      <MenuItem value="ACTIVE">ACTIVE</MenuItem>
                      <MenuItem value="PAUSED">PAUSED</MenuItem>
                      <MenuItem value="CANCELLED">CANCELLED</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12}><Button variant="contained" disabled={loading} onClick={updateSubscriptionStatus}>Update</Button></Grid>
              </Grid>
            </Paper>
          </Grid>
          <Grid item>
            <Paper elevation={3} sx={{ p: 2 }}>
              <Typography variant="h6" component="h3" gutterBottom>Saved Subscriptions</Typography>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Provider</TableCell>
                      <TableCell>Plan</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell align="right">Amount</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {subscriptions.map((sub) => (
                      <TableRow key={sub.transaction_id} hover>
                        <TableCell>{sub.provider_name}</TableCell>
                        <TableCell>{sub.plan_name}</TableCell>
                        <TableCell>{sub.status}</TableCell>
                        <TableCell align="right">{money.format(Number(sub.amount || 0))}</TableCell>
                      </TableRow>
                    ))}
                    {subscriptions.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={4}>No subscriptions saved yet.</TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </Paper>
          </Grid>
        </Grid>
      </Grid>
    </Grid>
  );
};
