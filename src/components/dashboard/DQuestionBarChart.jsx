/**
 * D문항 응답 통계 막대그래프
 */

import { Bar } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js'

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend)

const DQuestionBarChart = ({ data, title, showComparison = false, preData = null }) => {
  const chartData = {
    labels: data.data.map((item) => `${item.number}번`),
    datasets: showComparison && preData
      ? [
          {
            label: '사전',
            data: preData.data.map((item) => item.count),
            backgroundColor: 'rgba(59, 130, 246, 0.6)',
            borderColor: 'rgba(59, 130, 246, 1)',
            borderWidth: 1,
          },
          {
            label: '사후',
            data: data.data.map((item) => item.count),
            backgroundColor: 'rgba(16, 185, 129, 0.6)',
            borderColor: 'rgba(16, 185, 129, 1)',
            borderWidth: 1,
          },
        ]
      : [
          {
            label: '선택 횟수',
            data: data.data.map((item) => item.count),
            backgroundColor: 'rgba(37, 99, 235, 0.6)',
            borderColor: 'rgba(37, 99, 235, 1)',
            borderWidth: 1,
          },
        ],
  }

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: showComparison,
        position: 'top',
      },
      title: {
        display: true,
        text: title || 'D문항 응답 통계',
        font: {
          size: 16,
          weight: 'bold',
        },
      },
      tooltip: {
        callbacks: {
          label: function (context) {
            const item = data.data[context.dataIndex]
            return `선택 횟수: ${item.count}회 (${item.percentage}%)`
          },
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          stepSize: 1,
        },
      },
    },
  }

  return (
    <div style={styles.container}>
      <Bar data={chartData} options={options} />
    </div>
  )
}

const styles = {
  container: {
    height: '400px',
    padding: '16px',
    background: 'transparent',
  },
}

export default DQuestionBarChart

