/**
 * 증진도 레이더 차트 컴포넌트
 */

import { Radar } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
} from 'chart.js'

ChartJS.register(RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend)

const GrowthRadarChart = ({ data }) => {
  // B 영역 문항을 3개 그룹으로 묶기 (인지: B1-B4, 태도: B5-B8, 행동: B9-B12)
  const cognitiveItems = data.filter((d) => ['B1', 'B2', 'B3', 'B4'].includes(d.id))
  const attitudeItems = data.filter((d) => ['B5', 'B6', 'B7', 'B8'].includes(d.id))
  const behaviorItems = data.filter((d) => ['B9', 'B10', 'B11', 'B12'].includes(d.id))

  const groupedData = [
    {
      label: '인지 영역',
      value:
        cognitiveItems.length > 0
          ? cognitiveItems.reduce((sum, d) => sum + d.average, 0) / cognitiveItems.length
          : 0,
    },
    {
      label: '태도 영역',
      value:
        attitudeItems.length > 0
          ? attitudeItems.reduce((sum, d) => sum + d.average, 0) / attitudeItems.length
          : 0,
    },
    {
      label: '행동 영역',
      value:
        behaviorItems.length > 0
          ? behaviorItems.reduce((sum, d) => sum + d.average, 0) / behaviorItems.length
          : 0,
    },
  ]

  const chartData = {
    labels: groupedData.map((item) => item.label),
    datasets: [
      {
        label: '증진도',
        data: groupedData.map((item) => item.value),
        backgroundColor: 'rgba(16, 185, 129, 0.2)',
        borderColor: 'rgba(16, 185, 129, 1)',
        borderWidth: 2,
        pointBackgroundColor: 'rgba(16, 185, 129, 1)',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: 'rgba(16, 185, 129, 1)',
      },
    ],
  }

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        callbacks: {
          label: function (context) {
            return `증진도: ${context.parsed.r.toFixed(2)}점`
          },
        },
      },
    },
    scales: {
      r: {
        beginAtZero: true,
        max: 5,
        ticks: {
          stepSize: 1,
        },
      },
    },
  }

  return (
    <div style={styles.container}>
      <h4 style={styles.title}>증진도 분석 (B 영역)</h4>
      <Radar data={chartData} options={options} />
    </div>
  )
}

const styles = {
  container: {
    height: '350px',
    padding: '16px',
    background: 'transparent',
  },
  title: {
    margin: '0 0 16px 0',
    fontSize: '1.1rem',
    fontWeight: 600,
    color: '#2d8659',
  },
}

export default GrowthRadarChart

