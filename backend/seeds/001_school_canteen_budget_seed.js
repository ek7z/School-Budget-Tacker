const months = [
  { name: 'June', order: 1 },
  { name: 'July', order: 2 },
  { name: 'August', order: 3 },
  { name: 'September', order: 4 },
  { name: 'October', order: 5 },
  { name: 'November', order: 6 },
  { name: 'December', order: 7 },
  { name: 'January', order: 8 },
  { name: 'February', order: 9 },
  { name: 'March', order: 10 }
];

const budgetRecords = [
  {
    schoolName: 'Canumay West Elementary School',
    previousSchoolNames: ['CANUMAY WEST ELEMENTARY SCHOOL'],
    schoolYear: '2025 - 2026',
    avgGain: 15,
    enrollment: 2500,
    preparedBy: 'MOISES M. MELENDEZ, III',
    recommendingApproval: 'EDNA S. MADRID',
    approvedBy: 'NOEL D. BAGANO',
    status: 'active',
    notes: 'Seeded from Canumay West Elementary School annual budget workbook for SY 2025 - 2026.',
    categories: [
      {
        name: 'Feeding Fund (for malnourished learners)',
        percentage: 0.35,
        items: [
          ['Ready to eat food stuff', 50000],
          ['Food supplies for hot meals', 32250],
          ['Supplies and equipment (related to food preparation for feeding)', 27500],
          ['LPG (for hot meals)', 11500],
          ['Transpo for the purchase of feeding supplies', 10000]
        ]
      },
      {
        name: 'Clinic Fund',
        percentage: 0.05,
        items: [
          ['Medical Supplies', 7000],
          ['Medical Equipment (AED, Oxymeter etc.)', 5750],
          ['Drugs / Medicines', 3000],
          ['Hospital fees (for minor injuries of learners)', 3000]
        ]
      },
      {
        name: 'School Operation',
        percentage: 0.25,
        items: [
          ['Janitorial supplies & equipment', 4000],
          ['Office supplies & equipment', 4000],
          ['Minor repair of canteen (electrical and plumbing)', 6000],
          ['Representation', 13000],
          ['Drinking water', 3250],
          ['Training (Transpo, Reg. Fee & Food)', 5000],
          ['Wages of Utility Worker (Watchmen, Janitors)', 45000],
          ['Notarial services', 1500],
          ['Load allowance', 12000]
        ]
      },
      {
        name: 'Faculty & Student Devt Fund',
        percentage: 0.15,
        items: [
          ['Learning and Development of Teachers(Training, Workshop, SLAC etc)', 40000],
          ['Training and Contest of Learners (Note: Training covers food, registration, and food subject to availability of funds)', 16250]
        ]
      },
      {
        name: 'Home Economics Fund',
        percentage: 0.1,
        items: [
          ['Home Economics tools and supplies', 10000],
          ['Curtains & Other housekeeping materials', 10000],
          ['Furniture', 4500],
          ['Industrial Arts tools and supplies', 3000],
          ['Expenses related to HE and IA (D/R/NFOT)', 10000]
        ]
      },
      {
        name: 'Revolving Funds',
        percentage: 0.1,
        items: [
          ['Purchase of goods', 30000],
          ['Payment of deliveries', 7500]
        ]
      }
    ]
  }
];

export async function seed(knex) {
  await knex.transaction(async (trx) => {
    await removeOutdatedSeededBudgets(trx);
    for (const record of budgetRecords) {
      await upsertSeededBudget(trx, record);
    }
  });
}

async function removeOutdatedSeededBudgets(trx) {
  const allowedKeys = new Set(
    budgetRecords.map((record) => `${record.schoolName}::${record.schoolYear}`)
  );
  const seededBudgets = await trx('budget_years')
    .select('id', 'school_name', 'school_year', 'notes')
    .where('notes', 'like', 'Seeded from %');

  for (const budget of seededBudgets) {
    const key = `${budget.school_name}::${budget.school_year}`;
    if (!allowedKeys.has(key)) {
      await trx('budget_years').where({ id: budget.id }).delete();
    }
  }
}

async function upsertSeededBudget(trx, record) {
  const schoolNameAliases = [record.schoolName, ...(record.previousSchoolNames || [])];
  const existing = await trx('budget_years')
    .where({ school_year: record.schoolYear })
    .whereIn('school_name', schoolNameAliases)
    .first();

  if (existing && !String(existing.notes || '').startsWith('Seeded from')) return;

  if (existing) {
    await trx('budget_categories').where({ budget_year_id: existing.id }).delete();
    await trx('budget_years').where({ id: existing.id }).delete();
  }

  const monthCount = months.length;
  const totalBudget = record.avgGain * record.enrollment * monthCount;
  const [budgetYearId] = await trx('budget_years').insert({
    school_name: record.schoolName,
    school_year: record.schoolYear,
    avg_gain_per_capita: record.avgGain,
    total_enrollment: record.enrollment,
    months_count: monthCount,
    total_budget: totalBudget,
    prepared_by_name: record.preparedBy,
    recommending_approval_name: record.recommendingApproval,
    approved_by_name: record.approvedBy,
    notes: record.notes,
    status: record.status
  });

  for (const [categoryIndex, category] of record.categories.entries()) {
    const allocatedAmount = roundMoney(totalBudget * category.percentage);
    const [categoryId] = await trx('budget_categories').insert({
      budget_year_id: budgetYearId,
      name: category.name,
      percentage: category.percentage.toFixed(4),
      allocated_amount: allocatedAmount,
      sort_order: categoryIndex + 1
    });

    for (const [itemName, annualAmount] of category.items) {
      const [itemId] = await trx('budget_items').insert({
        budget_category_id: categoryId,
        item_name: itemName,
        annual_amount: annualAmount,
        notes: null
      });

      await trx('budget_item_months').insert(
        splitAmountAcrossMonths(annualAmount).map((allocation) => ({
          budget_item_id: itemId,
          month_name: allocation.month_name,
          month_order: allocation.month_order,
          amount: allocation.amount
        }))
      );
    }
  }
}

function roundMoney(value) {
  return Math.round(Number(value) * 100) / 100;
}

function splitAmountAcrossMonths(value) {
  const cents = Math.round(Number(value || 0) * 100);
  const base = Math.floor(cents / months.length);
  let remainder = cents - base * months.length;

  return months.map((month) => {
    const extra = remainder > 0 ? 1 : 0;
    remainder -= extra;

    return {
      month_name: month.name,
      month_order: month.order,
      amount: ((base + extra) / 100).toFixed(2)
    };
  });
}
