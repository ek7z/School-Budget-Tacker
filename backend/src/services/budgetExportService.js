import { db } from '../config/db.js';
import { findBudgetYearById } from '../repositories/budgetYearRepository.js';
import { httpError } from '../utils/httpError.js';

const MONTHS = [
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

export async function buildBudgetExcelExport(id) {
  const budget = await findBudgetYearById(db, id);
  if (!budget) throw httpError(404, 'Budget year not found');

  return {
    filename: `canteen-budget-${safeFilename(budget.school_year)}.xls`,
    content: buildWorkbookXml(budget)
  };
}

function buildWorkbookXml(budget) {
  const categories = budget.categories || [];
  const categoryRows = categories.map((category) => {
    const items = category.items || [];
    const itemTotal = items.reduce((sum, item) => sum + amount(item.annual_amount), 0);
    const monthTotals = MONTHS.map((month) => (
      items.reduce((sum, item) => {
        const allocation = (item.month_allocations || []).find((entry) => Number(entry.month_order) === month.order);
        return sum + amount(allocation?.amount);
      }, 0)
    ));

    return {
      ...category,
      itemTotal,
      remaining: amount(category.allocated_amount) - itemTotal,
      monthTotals,
      monthTotal: monthTotals.reduce((sum, value) => sum + value, 0)
    };
  });

  return `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:o="urn:schemas-microsoft-com:office:office"
 xmlns:x="urn:schemas-microsoft-com:office:excel"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
 <Styles>
  <Style ss:ID="Title"><Font ss:Bold="1" ss:Size="14"/><Alignment ss:Horizontal="Center"/></Style>
  <Style ss:ID="Header"><Font ss:Bold="1"/><Interior ss:Color="#DCEBFF" ss:Pattern="Solid"/></Style>
  <Style ss:ID="Money"><NumberFormat ss:Format="&quot;PHP &quot;#,##0.00"/></Style>
  <Style ss:ID="Percent"><NumberFormat ss:Format="0%"/></Style>
 </Styles>
 ${summarySheet(budget, categoryRows)}
 ${categorySheet(categoryRows)}
 ${monthlySheet(categoryRows)}
 ${itemSheet(categories)}
</Workbook>`;
}

function summarySheet(budget, categoryRows) {
  const totalAllocated = categoryRows.reduce((sum, row) => sum + amount(row.allocated_amount), 0);
  const itemTotal = categoryRows.reduce((sum, row) => sum + row.itemTotal, 0);

  return worksheet('Summary', [
    [text('School Canteen Annual Budget Preparation', 'Title', 5)],
    [],
    [label('School Name'), text(budget.school_name)],
    [label('School Year'), text(budget.school_year)],
    [label('Average Gain Per Capita'), moneyCell(budget.avg_gain_per_capita)],
    [label('Enrollment'), numberCell(budget.total_enrollment)],
    [label('Months Count'), numberCell(budget.months_count)],
    [label('Total Budget'), moneyCell(budget.total_budget)],
    [label('Total Allocated'), moneyCell(totalAllocated)],
    [label('Item Total'), moneyCell(itemTotal)],
    [label('Remaining'), moneyCell(totalAllocated - itemTotal)],
    [],
    [label('Prepared By'), text(budget.prepared_by_name || '')],
    [label('Recommending Approval'), text(budget.recommending_approval_name || '')],
    [label('Approved By'), text(budget.approved_by_name || '')],
    [label('Notes'), text(budget.notes || '')]
  ]);
}

function categorySheet(categoryRows) {
  const rows = [
    [header('Category'), header('Percent'), header('Allocated'), header('Item Total'), header('Remaining'), header('Item Count')]
  ];

  for (const row of categoryRows) {
    rows.push([
      text(row.name),
      percentCell(row.percentage),
      moneyCell(row.allocated_amount),
      moneyCell(row.itemTotal),
      moneyCell(row.remaining),
      numberCell((row.items || []).length)
    ]);
  }

  return worksheet('Categories', rows);
}

function monthlySheet(categoryRows) {
  const rows = [
    [header('Category'), ...MONTHS.map((month) => header(month.shortName)), header('Total')]
  ];

  for (const row of categoryRows) {
    rows.push([
      text(row.name),
      ...row.monthTotals.map((value) => moneyCell(value)),
      moneyCell(row.monthTotal)
    ]);
  }

  return worksheet('Monthly Allocation', rows);
}

function itemSheet(categories) {
  const rows = [
    [header('Category'), header('Item'), header('Annual Amount'), ...MONTHS.map((month) => header(month.shortName)), header('Monthly Total'), header('Difference'), header('Notes')]
  ];

  for (const category of categories) {
    for (const item of category.items || []) {
      const monthAmounts = MONTHS.map((month) => {
        const allocation = (item.month_allocations || []).find((entry) => Number(entry.month_order) === month.order);
        return amount(allocation?.amount);
      });
      const monthTotal = monthAmounts.reduce((sum, value) => sum + value, 0);
      const annual = amount(item.annual_amount);

      rows.push([
        text(category.name),
        text(item.item_name),
        moneyCell(annual),
        ...monthAmounts.map((value) => moneyCell(value)),
        moneyCell(monthTotal),
        moneyCell(monthTotal - annual),
        text(item.notes || '')
      ]);
    }
  }

  return worksheet('Budget Items', rows);
}

function worksheet(name, rows) {
  return `<Worksheet ss:Name="${xml(name)}"><Table>${rows.map(rowXml).join('')}</Table></Worksheet>`;
}

function rowXml(row) {
  return `<Row>${row.map((cell) => cell || '<Cell/>').join('')}</Row>`;
}

function header(value) {
  return text(value, 'Header');
}

function label(value) {
  return text(value, 'Header');
}

function text(value, style, mergeAcross) {
  return `<Cell${style ? ` ss:StyleID="${style}"` : ''}${mergeAcross ? ` ss:MergeAcross="${mergeAcross}"` : ''}><Data ss:Type="String">${xml(value)}</Data></Cell>`;
}

function numberCell(value) {
  return `<Cell><Data ss:Type="Number">${Number(value || 0)}</Data></Cell>`;
}

function moneyCell(value) {
  return `<Cell ss:StyleID="Money"><Data ss:Type="Number">${amount(value).toFixed(2)}</Data></Cell>`;
}

function percentCell(value) {
  return `<Cell ss:StyleID="Percent"><Data ss:Type="Number">${Number(value || 0)}</Data></Cell>`;
}

function xml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function amount(value) {
  const number = Number(value);
  return Number.isFinite(number) ? Math.round(number * 100) / 100 : 0;
}

function safeFilename(value) {
  return String(value || 'budget').replace(/[^a-z0-9-]+/gi, '-').replace(/^-|-$/g, '').toLowerCase();
}
