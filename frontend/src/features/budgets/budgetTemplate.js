export const BUDGET_MONTHS = [
  { name: 'June', shortName: 'JUN', order: 1 },
  { name: 'July', shortName: 'JUL', order: 2 },
  { name: 'August', shortName: 'AUG', order: 3 },
  { name: 'September', shortName: 'SEP', order: 4 },
  { name: 'October', shortName: 'OCT', order: 5 },
  { name: 'November', shortName: 'NOV', order: 6 },
  { name: 'December', shortName: 'DEC', order: 7 },
  { name: 'January', shortName: 'JAN', order: 8 },
  { name: 'February', shortName: 'FEB', order: 9 },
  { name: 'March', shortName: 'MAR', order: 10 }
];

export const CATEGORY_TEMPLATE = [
  {
    name: 'Feeding Fund (for malnourished learners)',
    percentage: 0.35,
    items: [
      'Ready to eat food stuff',
      'Food supplies for hot meals',
      'Supplies and equipment (related to food preparation for feeding)',
      'LPG (for hot meals)',
      'Transpo for the purchase of feeding supplies'
    ]
  },
  {
    name: 'Clinic Fund',
    percentage: 0.05,
    items: [
      'Medical Supplies',
      'Medical Equipment (AED, Oxymeter etc.)',
      'Drugs / Medicines',
      'Hospital fees (for minor injuries of learners)'
    ]
  },
  {
    name: 'School Operation',
    percentage: 0.25,
    items: [
      'Janitorial supplies & equipment',
      'Office supplies & equipment',
      'Minor repair of canteen (electrical and plumbing)',
      'Representation',
      'Drinking water',
      'Training (Transpo, Reg. Fee & Food)',
      'Wages of Utility Worker (Watchmen, Janitors, Cook, Helper)',
      'Notarial services',
      'School Vehicle Insurance',
      'Other supplies and equipment for School Operation'
    ]
  },
  {
    name: 'Faculty & Student Devt Fund',
    percentage: 0.15,
    items: [
      'Learning and Development of Teachers(Training, Workshop, SLAC etc)',
      'Training and Contest of Learners/Teachers (Note: Training covers transportation, registration, and food subject to availability of funds)',
      'Other supplies and equipment for L&D of Teachers and Learners'
    ]
  },
  {
    name: 'Home Economics Fund',
    percentage: 0.1,
    items: [
      'Home Economics tools and supplies',
      'Curtains & Other housekeeping materials',
      'Furniture',
      'Industrial Arts tools and supplies',
      'Expenses related to HE and IA (D/R/NFOT)'
    ]
  },
  {
    name: 'Revolving Funds',
    percentage: 0.1,
    items: ['Purchase of goods', 'Payment of deliveries']
  }
];

export function createBlankBudget() {
  return CATEGORY_TEMPLATE.map((category, categoryIndex) => ({
    name: category.name,
    percentage: category.percentage,
    sort_order: categoryIndex + 1,
    items: category.items.map((itemName) => ({
      item_name: itemName,
      annual_amount: 0,
      notes: '',
      month_allocations: BUDGET_MONTHS.map((month) => ({
        month_name: month.name,
        month_order: month.order,
        amount: 0
      }))
    }))
  }));
}
