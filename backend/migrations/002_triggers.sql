CREATE OR REPLACE FUNCTION fn_validate_subscription_supertype()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  v_txn_type TEXT;
BEGIN
  SELECT txn_type INTO v_txn_type
  FROM transactions
  WHERE id = NEW.transaction_id;

  IF v_txn_type IS NULL THEN
    RAISE EXCEPTION 'Transaction % does not exist', NEW.transaction_id;
  END IF;

  IF v_txn_type <> 'SUBSCRIPTION' THEN
    RAISE EXCEPTION 'Transaction % is type %, expected SUBSCRIPTION', NEW.transaction_id, v_txn_type;
  END IF;

  RETURN NEW;
END;
$$;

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

    INSERT INTO pending_actions (subscription_id, action_type, reason)
    SELECT NEW.transaction_id, 'TRIAL_AUTO_KILL',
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

CREATE OR REPLACE FUNCTION fn_audit_subscription_update()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  INSERT INTO audit_log (actor_user_id, entity_name, entity_id, action, before_state, after_state)
  VALUES (
    NULL,
    'subscriptions',
    NEW.transaction_id::TEXT,
    'SUBSCRIPTION_UPDATED',
    OLD::TEXT,
    NEW::TEXT
  );

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_validate_subscription_supertype ON subscriptions;
CREATE TRIGGER trg_validate_subscription_supertype
BEFORE INSERT OR UPDATE ON subscriptions
FOR EACH ROW EXECUTE FUNCTION fn_validate_subscription_supertype();

DROP TRIGGER IF EXISTS trg_subscription_kill_switch ON subscriptions;
CREATE TRIGGER trg_subscription_kill_switch
BEFORE INSERT OR UPDATE ON subscriptions
FOR EACH ROW EXECUTE FUNCTION fn_subscription_kill_switch();

DROP TRIGGER IF EXISTS trg_audit_subscription_update ON subscriptions;
CREATE TRIGGER trg_audit_subscription_update
AFTER UPDATE ON subscriptions
FOR EACH ROW EXECUTE FUNCTION fn_audit_subscription_update();
