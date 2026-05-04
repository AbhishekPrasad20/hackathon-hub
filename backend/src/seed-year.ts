import * as dotenv from 'dotenv';
dotenv.config();

import { pool, withTransaction } from './db';

async function seedOneYear() {
  await withTransaction(async (client) => {
    // 1. Create demo user
    const userRes = await client.query(
      `INSERT INTO users (email, full_name)
       VALUES ('demo@iiita.ac.in', 'Demo User')
       ON CONFLICT (email) DO UPDATE SET full_name = EXCLUDED.full_name
       RETURNING id`
    );
    const userId = userRes.rows[0].id;
    console.log(`User: ${userId}`);

    // 2. Create categories
    const categoryDefs: [string, string][] = [
      ['Food & Dining', 'EXPENSE'],
      ['Transport', 'EXPENSE'],
      ['Entertainment', 'EXPENSE'],
      ['Utilities', 'EXPENSE'],
      ['Rent', 'EXPENSE'],
      ['Shopping', 'EXPENSE'],
      ['Healthcare', 'EXPENSE'],
      ['Education', 'EXPENSE'],
      ['Salary', 'INCOME'],
      ['Freelance', 'INCOME'],
    ];

    const categories: Record<string, number> = {};
    for (const [name, type] of categoryDefs) {
      const res = await client.query(
        `INSERT INTO categories (user_id, name, category_type)
         VALUES ($1, $2, $3)
         ON CONFLICT (user_id, name, category_type)
         DO UPDATE SET name = EXCLUDED.name
         RETURNING id`,
        [userId, name, type]
      );
      categories[name] = res.rows[0].id;
    }
    console.log(`Categories: ${Object.keys(categories).length}`);

    // 3. Clear old transactions for this user (clean slate)
    await client.query(`DELETE FROM transactions WHERE user_id = $1`, [userId]);
    console.log('Cleared old transactions');

    // 4. Generate 1 year of transactions
    const now = new Date();
    const oneYearAgo = new Date(now);
    oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);

    const expenseCategories = [
      { name: 'Food & Dining',  minAmt: 50,   maxAmt: 800,   freqPerMonth: 20 },
      { name: 'Transport',      minAmt: 30,   maxAmt: 500,   freqPerMonth: 10 },
      { name: 'Entertainment',  minAmt: 100,  maxAmt: 1500,  freqPerMonth: 4  },
      { name: 'Utilities',      minAmt: 500,  maxAmt: 3000,  freqPerMonth: 2  },
      { name: 'Rent',           minAmt: 8000, maxAmt: 12000, freqPerMonth: 1  },
      { name: 'Shopping',       minAmt: 200,  maxAmt: 5000,  freqPerMonth: 3  },
      { name: 'Healthcare',     minAmt: 100,  maxAmt: 2000,  freqPerMonth: 1  },
      { name: 'Education',      minAmt: 500,  maxAmt: 3000,  freqPerMonth: 1  },
    ];

    const notes: Record<string, string[]> = {
      'Food & Dining':  ['Zomato order', 'Swiggy delivery', 'Campus canteen', 'Chai stall', 'Dinner out', 'Maggi run', 'Dominos', 'Biryani treat', 'Mess fee', 'Juice shop'],
      'Transport':      ['Ola ride', 'Bus pass', 'Auto fare', 'Petrol fill', 'Metro card', 'Rapido bike', 'Train ticket'],
      'Entertainment':  ['Movie ticket', 'Netflix', 'Spotify', 'Gaming topup', 'Concert ticket', 'Bowling night'],
      'Utilities':      ['Electricity bill', 'Water bill', 'WiFi recharge', 'Gas cylinder', 'Phone recharge'],
      'Rent':           ['Monthly rent', 'PG rent', 'Room rent'],
      'Shopping':       ['Amazon order', 'Flipkart order', 'Clothes', 'Shoes', 'Phone cover', 'Books'],
      'Healthcare':     ['Pharmacy', 'Doctor visit', 'Lab test', 'Gym membership'],
      'Education':      ['Course fee', 'Udemy course', 'Books', 'Stationery', 'Exam fee'],
    };

    let txnCount = 0;
    const insertValues: string[] = [];
    const insertParams: any[] = [];
    let paramIndex = 1;

    for (let month = 0; month < 12; month++) {
      for (const cat of expenseCategories) {
        const categoryId = categories[cat.name];
        // Slight randomness in frequency
        const count = Math.max(1, cat.freqPerMonth + Math.floor(Math.random() * 3) - 1);

        for (let i = 0; i < count; i++) {
          const txnDate = new Date(oneYearAgo);
          txnDate.setMonth(txnDate.getMonth() + month);
          txnDate.setDate(1 + Math.floor(Math.random() * 28));
          txnDate.setHours(8 + Math.floor(Math.random() * 14), Math.floor(Math.random() * 60));

          let amount = cat.minAmt + Math.random() * (cat.maxAmt - cat.minAmt);
          amount = Math.round(amount * 100) / 100;

          // Inject a few anomaly spikes (for Z-score demo)
          if (month === 3 && i === 0 && cat.name === 'Shopping') amount = 19999;
          if (month === 7 && i === 0 && cat.name === 'Entertainment') amount = 14500;
          if (month === 10 && i === 0 && cat.name === 'Food & Dining') amount = 8500;

          const noteList = notes[cat.name] || ['Misc expense'];
          const note = noteList[Math.floor(Math.random() * noteList.length)];

          insertValues.push(`($${paramIndex}, $${paramIndex + 1}, 'ONE_TIME', $${paramIndex + 2}, 'INR', $${paramIndex + 3}, $${paramIndex + 4})`);
          insertParams.push(userId, categoryId, amount, txnDate.toISOString(), note);
          paramIndex += 5;
          txnCount++;
        }
      }

      // Monthly salary income
      const salaryDate = new Date(oneYearAgo);
      salaryDate.setMonth(salaryDate.getMonth() + month);
      salaryDate.setDate(1);
      const salary = 25000 + Math.floor(Math.random() * 5000);
      insertValues.push(`($${paramIndex}, $${paramIndex + 1}, 'ONE_TIME', $${paramIndex + 2}, 'INR', $${paramIndex + 3}, $${paramIndex + 4})`);
      insertParams.push(userId, categories['Salary'], salary, salaryDate.toISOString(), 'Monthly salary');
      paramIndex += 5;
      txnCount++;

      // Occasional freelance income
      if (month % 3 === 0) {
        const flDate = new Date(oneYearAgo);
        flDate.setMonth(flDate.getMonth() + month);
        flDate.setDate(15 + Math.floor(Math.random() * 10));
        const flAmount = 3000 + Math.floor(Math.random() * 7000);
        insertValues.push(`($${paramIndex}, $${paramIndex + 1}, 'ONE_TIME', $${paramIndex + 2}, 'INR', $${paramIndex + 3}, $${paramIndex + 4})`);
        insertParams.push(userId, categories['Freelance'], flAmount, flDate.toISOString(), 'Freelance project');
        paramIndex += 5;
        txnCount++;
      }
    }

    // Batch insert all transactions
    await client.query(
      `INSERT INTO transactions (user_id, category_id, txn_type, amount, currency, txn_date, note)
       VALUES ${insertValues.join(', ')}`,
      insertParams
    );
    console.log(`Inserted ${txnCount} transactions over 12 months`);

    // 5. Create 3 subscriptions
    const subscriptionDefs = [
      { provider: 'Netflix',   plan: 'Mobile',       cat: 'Entertainment', amount: 149,  status: 'ACTIVE',    trialEnd: null,  autoKill: false, billing: 'MONTHLY' },
      { provider: 'Spotify',   plan: 'Student',      cat: 'Entertainment', amount: 59,   status: 'ACTIVE',    trialEnd: null,  autoKill: false, billing: 'MONTHLY' },
      { provider: 'AWS',       plan: 'Free Tier',    cat: 'Education',     amount: 499,  status: 'TRIAL',     trialEnd: -5,    autoKill: true,  billing: 'MONTHLY' },
    ];

    for (const sub of subscriptionDefs) {
      const txnDate = new Date(now);
      txnDate.setDate(txnDate.getDate() - 40);

      const subTxn = await client.query(
        `INSERT INTO transactions (user_id, category_id, txn_type, amount, currency, txn_date, note)
         VALUES ($1, $2, 'SUBSCRIPTION', $3, 'INR', $4, $5)
         RETURNING id`,
        [userId, categories[sub.cat], sub.amount, txnDate.toISOString(), `${sub.provider} ${sub.plan}`]
      );

      const trialEnd = sub.trialEnd !== null
        ? `CURRENT_DATE + ${sub.trialEnd}`
        : 'NULL';
      const nextBilling = `CURRENT_DATE + 28`;

      await client.query(
        `INSERT INTO subscriptions (transaction_id, provider_name, plan_name, status, trial_end_date, next_billing_date, auto_kill, billing_cycle)
         VALUES ($1, $2, $3, $4, ${trialEnd}, ${nextBilling}, $5, $6)
         ON CONFLICT (transaction_id) DO NOTHING`,
        [subTxn.rows[0].id, sub.provider, sub.plan, sub.status, sub.autoKill, sub.billing]
      );
    }
    console.log(`Created ${subscriptionDefs.length} subscriptions`);

    // 6. Refresh materialized view
    await client.query('REFRESH MATERIALIZED VIEW mv_monthly_spending_summary');
    console.log('Refreshed materialized view');

    console.log('\n=== SEED COMPLETE ===');
    console.log(`User ID: ${userId}`);
    console.log(`Transactions: ${txnCount}`);
    console.log(`Copy this UUID into the frontend to explore the data.`);
  });

  await pool.end();
}

seedOneYear().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
