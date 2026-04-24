import { Doughnut } from 'react-chartjs-2';
import { baseChartOptions, chartColors } from './chartDefaults.js';

export function AllocationDoughnut({ labels, values }) {
  const total = values.reduce((sum, value) => sum + Number(value || 0), 0);
  const data = {
    labels,
    datasets: [
      {
        data: total > 0 ? values : [1],
        backgroundColor: total > 0 ? chartColors : ['#e2e8f0'],
        borderColor: '#ffffff',
        borderWidth: 3,
        hoverOffset: 6
      }
    ]
  };

  return (
    <Doughnut
      data={data}
      options={{
        ...baseChartOptions,
        cutout: '68%',
        plugins: {
          ...baseChartOptions.plugins,
          legend: {
            ...baseChartOptions.plugins.legend,
            position: 'bottom'
          }
        }
      }}
    />
  );
}
