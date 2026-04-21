CREATE OR REPLACE FUNCTION fn_subscription_kill_switch()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at := NOW();

  IF NEW.trial_end_date IS NOT NULL
     AND NEW.auto_kill = TRUE
     AND NEW.status IN ('TRIAL', 'ACTIVE')
     AND NEW.trial_end_date < CURRENT_DATE THEN
    NEW.status := 'CANCELLED';
  END IF;

  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION fn_subscription_kill_switch_log_action()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.status = 'CANCELLED'
     AND NEW.auto_kill = TRUE
     AND NEW.trial_end_date IS NOT NULL
     AND NEW.trial_end_date < CURRENT_DATE THEN
    INSERT INTO pending_actions (subscription_id, action_type, reason)
    SELECT NEW.transaction_id,
           'TRIAL_AUTO_KILL',
           'Trial expired and subscription was auto-cancelled by trigger'
    WHERE NOT EXISTS (
      SELECT 1
      FROM pending_actions pa
      WHERE pa.subscription_id = NEW.transaction_id
        AND pa.action_type = 'TRIAL_AUTO_KILL'
        AND pa.status = 'OPEN'
    );
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_subscription_kill_switch ON subscriptions;
CREATE TRIGGER trg_subscription_kill_switch
BEFORE INSERT OR UPDATE ON subscriptions
FOR EACH ROW EXECUTE FUNCTION fn_subscription_kill_switch();

DROP TRIGGER IF EXISTS trg_subscription_kill_switch_log_action ON subscriptions;
CREATE TRIGGER trg_subscription_kill_switch_log_action
AFTER INSERT OR UPDATE ON subscriptions
FOR EACH ROW EXECUTE FUNCTION fn_subscription_kill_switch_log_action();
