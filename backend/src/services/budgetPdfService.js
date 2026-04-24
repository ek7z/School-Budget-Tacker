import PDFDocument from 'pdfkit';
import { db } from '../config/db.js';
import { findBudgetYearById } from '../repositories/budgetYearRepository.js';
import { getSettings } from '../repositories/settingsRepository.js';
import { httpError } from '../utils/httpError.js';

const MONTHS = ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'];

export async function buildBudgetPdfExport(id) {
  const budget = await findBudgetYearById(db, id);
  if (!budget) throw httpError(404, 'Budget year not found');

  const settings = await getSettings(db);
  const buffer = await renderPdf(budget, settings);

  return {
    filename: `canteen-budget-${safeFilename(budget.school_year)}.pdf`,
    content: buffer
  };
}

function renderPdf(budget, settings) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', layout: 'landscape', margin: 32 });
    const chunks = [];

    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    drawHeader(doc, budget, settings);
    drawSummary(doc, budget);
    drawCategories(doc, budget);
    drawMonthlySummary(doc, budget);
    drawSignatories(doc, budget);

    doc.end();
  });
}

function drawHeader(doc, budget, settings) {
  doc.font('Helvetica-Bold').fontSize(14).text('School Canteen Fund Annual Budget Preparation', { align: 'center' });
  doc.moveDown(0.25);
  doc.font('Helvetica-Bold').fontSize(11).text(budget.school_name, { align: 'center' });
  if (settings?.school_address) doc.font('Helvetica').fontSize(9).text(settings.school_address, { align: 'center' });
  if (settings?.division_name) doc.font('Helvetica').fontSize(9).text(settings.division_name, { align: 'center' });
  doc.font('Helvetica').fontSize(9).text(`School Year ${budget.school_year}`, { align: 'center' });
  doc.moveDown(1);
}

function drawSummary(doc, budget) {
  const rows = [
    ['Average Gain Per Capita', money(budget.avg_gain_per_capita)],
    ['Enrollment', Number(budget.total_enrollment || 0).toLocaleString('en-PH')],
    ['Months Count', String(budget.months_count || 0)],
    ['Total Budget', money(budget.total_budget)]
  ];

  doc.font('Helvetica-Bold').fontSize(10).text('Budget Summary');
  drawKeyValueRows(doc, rows, 38, doc.y + 6);
  doc.moveDown(1.2);
}

function drawCategories(doc, budget) {
  const rows = (budget.categories || []).map((category) => {
    const itemTotal = (category.items || []).reduce((sum, item) => sum + amount(item.annual_amount), 0);
    const allocated = amount(category.allocated_amount);
    return [
      category.name,
      percent(category.percentage),
      money(allocated),
      money(itemTotal),
      money(allocated - itemTotal)
    ];
  });

  doc.font('Helvetica-Bold').fontSize(10).text('Category Allocation Summary');
  drawTable(doc, ['Category', 'Percent', 'Allocated', 'Item Total', 'Remaining'], rows, [250, 70, 100, 100, 100]);
  doc.moveDown(0.8);
}

function drawMonthlySummary(doc, budget) {
  const rows = (budget.categories || []).map((category) => {
    const monthTotals = MONTHS.map((_, index) => (
      (category.items || []).reduce((sum, item) => {
        const allocation = (item.month_allocations || []).find((month) => Number(month.month_order) === index + 1);
        return sum + amount(allocation?.amount);
      }, 0)
    ));

    return [category.name, ...monthTotals.map(money), money(monthTotals.reduce((sum, value) => sum + value, 0))];
  });

  doc.font('Helvetica-Bold').fontSize(10).text('Monthly Allocation Summary');
  drawTable(doc, ['Category', ...MONTHS, 'Total'], rows, [190, ...Array(10).fill(50), 70], 7);
  doc.moveDown(1);
}

function drawSignatories(doc, budget) {
  const y = Math.max(doc.y + 28, 500);
  const width = 220;
  const signatories = [
    ['Prepared By', budget.prepared_by_name],
    ['Recommending Approval', budget.recommending_approval_name],
    ['Approved By', budget.approved_by_name]
  ];

  signatories.forEach(([label, name], index) => {
    const x = 48 + index * 255;
    doc.moveTo(x, y).lineTo(x + width, y).stroke();
    doc.font('Helvetica-Bold').fontSize(8).text(name || '', x, y + 6, { width, align: 'center' });
    doc.font('Helvetica').fontSize(7).text(label, x, y + 18, { width, align: 'center' });
  });
}

function drawKeyValueRows(doc, rows, x, y) {
  rows.forEach(([label, value], index) => {
    const rowY = y + index * 18;
    doc.font('Helvetica-Bold').fontSize(8).text(label, x, rowY, { width: 160 });
    doc.font('Helvetica').fontSize(8).text(value, x + 170, rowY, { width: 120, align: 'right' });
  });
}

function drawTable(doc, headers, rows, widths, fontSize = 8) {
  let y = doc.y + 8;
  const startX = 38;
  drawTableRow(doc, headers, widths, startX, y, true, fontSize);
  y += 20;

  rows.forEach((row) => {
    if (y > 500) {
      doc.addPage();
      y = 36;
      drawTableRow(doc, headers, widths, startX, y, true, fontSize);
      y += 20;
    }

    drawTableRow(doc, row, widths, startX, y, false, fontSize);
    y += 18;
  });

  doc.y = y + 6;
}

function drawTableRow(doc, row, widths, x, y, header, fontSize) {
  let cursorX = x;
  row.forEach((cell, index) => {
    doc.rect(cursorX, y, widths[index], header ? 18 : 16).strokeColor('#cbd5e1').stroke();
    doc
      .font(header ? 'Helvetica-Bold' : 'Helvetica')
      .fontSize(fontSize)
      .fillColor('#0f172a')
      .text(String(cell ?? ''), cursorX + 4, y + 5, {
        width: widths[index] - 8,
        align: index === 0 ? 'left' : 'right',
        ellipsis: true
      });
    cursorX += widths[index];
  });
}

function money(value) {
  return `PHP ${amount(value).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function percent(value) {
  return `${Math.round(Number(value || 0) * 10000) / 100}%`;
}

function amount(value) {
  const number = Number(value);
  return Number.isFinite(number) ? Math.round(number * 100) / 100 : 0;
}

function safeFilename(value) {
  return String(value || 'budget').replace(/[^a-z0-9-]+/gi, '-').replace(/^-|-$/g, '').toLowerCase();
}
