/**
 * 영역별 비교 차트 컴포넌트 (막대 차트)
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

const CategoryComparisonChart = ({ data, title, showComparison = false, yAxisLabel = '점', maxY = null }) => {
  const chartData = {
    labels: data.map((item) => item.category),
    datasets: showComparison
      ? [
          {
            label: '사전',
            data: data.map((item) => item.preAverage),
            backgroundColor: 'rgba(59, 130, 246, 0.6)',
            borderColor: 'rgba(59, 130, 246, 1)',
            borderWidth: 1,
          },
          {
            label: '사후',
            data: data.map((item) => item.postAverage),
            backgroundColor: 'rgba(16, 185, 129, 0.6)',
            borderColor: 'rgba(16, 185, 129, 1)',
            borderWidth: 1,
          },
        ]
      : [
          {
            label: yAxisLabel === '명' ? '인원 수' : '평균 점수',
            data: data.map((item) => item.average || item.preAverage),
            backgroundColor: 'rgba(59, 130, 246, 0.6)',
            borderColor: 'rgba(59, 130, 246, 1)',
            borderWidth: 1,
          },
        ],
  }

  // 최대값 계산 (maxY가 없으면 데이터 기반)
  const maxValue = maxY || Math.max(
    ...data.map((item) => {
      if (showComparison) {
        return Math.max(item.preAverage || 0, item.postAverage || 0)
      }
      return item.average || item.preAverage || 0
    })
  )
  const yAxisMax = maxY || Math.ceil(maxValue * 1.1) // 10% 여유

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: !!title,
        text: title,
        font: {
          size: 16,
          weight: 'bold',
        },
      },
      tooltip: {
        callbacks: {
          label: function (context) {
            const value = context.parsed.y
            return `${context.dataset.label}: ${yAxisLabel === '명' ? `${value}명` : `${value.toFixed(2)}점`}`
          },
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        max: maxY || (yAxisLabel === '명' ? undefined : 5),
        ticks: {
          stepSize: yAxisLabel === '명' ? 1 : 1,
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
    height: '300px',
    padding: '16px',
    background: 'transparent',
  },
}

export default CategoryComparisonChart

