import { Bar } from 'react-chartjs-2';
import { baseChartOptions } from './chartDefaults.js';

export function BudgetTrendChart({ labels, values }) {
  const data = {
    labels,
    datasets: [
      {
        label: 'Annual budget',
        data: values,
        backgroundColor: '#2563eb',
        borderRadius: 8,
        borderSkipped: false,
        maxBarThickness: 48
      }
    ]
  };

  return (
    <Bar
      data={data}
      options={{
        ...baseChartOptions,
        scales: {
          x: {
            grid: {
              display: false
            },
            ticks: {
              color: '#475569',
              font: {
                weight: 600
              }
            }
          },
          y: {
            beginAtZero: true,
            grid: {
              color: '#e2e8f0'
            },
            ticks: {
              color: '#64748b'
            }
          }
        },
        plugins: {
          ...baseChartOptions.plugins,
          legend: {
            display: false
          }
        }
      }}
    />
  );
}
