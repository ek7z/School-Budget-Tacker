import { Bar } from 'react-chartjs-2';
import { baseChartOptions } from './chartDefaults.js';

export function MonthlyBarChart({ labels, values }) {
  const data = {
    labels,
    datasets: [
      {
        label: 'Monthly allocation',
        data: values,
        backgroundColor: '#059669',
        borderRadius: 8,
        borderSkipped: false,
        maxBarThickness: 40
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
