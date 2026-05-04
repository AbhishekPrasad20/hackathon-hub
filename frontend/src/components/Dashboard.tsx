import { FC } from 'react';
import { Paper, Typography, TextField, Button, Box, Grid, Alert, CircularProgress } from '@mui/material';
import { CheckCircleOutline } from '@mui/icons-material';

interface Props {
  apiBase: string;
  setApiBase: (v: string) => void;
  hasApi: boolean;
  loading: boolean;
  message: string;
  health: any;
  runHealth: () => void;
  loadReferenceData: () => void;
  processExpiredTrials: () => void;
}

export const Dashboard: FC<Props> = ({
  apiBase, setApiBase, hasApi, loading, message, health, runHealth, loadReferenceData, processExpiredTrials
}) => {
  return (
    <Paper elevation={3} sx={{ p: 2, mb: 2 }}>
      <Typography variant="overline" color="text.secondary">
        Personal Finance x DBMS
      </Typography>
      <Typography variant="h4" component="h1" gutterBottom>
        Subscription Kill Switch Control Room
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
        Built for database-heavy demos: trigger behavior, materialized views,
        and anomaly detection with window functions.
      </Typography>

      <Grid container spacing={2} alignItems="center">
        <Grid item xs={12} sm>
          <TextField
            fullWidth
            label="Backend URL"
            value={apiBase}
            onChange={(e) => setApiBase(e.target.value)}
            variant="outlined"
            size="small"
          />
        </Grid>
        <Grid item xs={12} sm="auto">
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            <Button variant="contained" disabled={!hasApi || loading} onClick={runHealth}>Health Check</Button>
            <Button variant="outlined" disabled={!hasApi || loading} onClick={() => loadReferenceData()}>Load Real Data</Button>
            <Button variant="outlined" color="secondary" disabled={!hasApi || loading} onClick={processExpiredTrials}>Run Kill Switch</Button>
          </Box>
        </Grid>
      </Grid>

      <Box sx={{ mt: 2 }}>
        <Alert
          severity={loading ? 'info' : (health ? 'success' : 'warning')}
          icon={loading ? <CircularProgress size={20} /> : (health ? <CheckCircleOutline /> : undefined)}
        >
          {loading ? 'Working...' : message}
        </Alert>
      </Box>

      {health && (
        <Box
          component="pre"
          sx={{
            mt: 2,
            p: 1.5,
            bgcolor: 'rgba(0,0,0,0.2)',
            borderRadius: 1,
            overflowX: 'auto',
            fontFamily: 'monospace',
          }}
        >
          {JSON.stringify(health, null, 2)}
        </Box>
      )}
    </Paper>
  );
};
