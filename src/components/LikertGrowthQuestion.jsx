const growthOptions = [
  { value: '1', label: '전혀 증가하지 않았다' },
  { value: '2', label: '증가하지 않았다' },
  { value: '3', label: '보통이다' },
  { value: '4', label: '증가했다' },
  { value: '5', label: '매우 증가했다' },
]

const LikertGrowthQuestion = ({ question, value, onChange }) => {
  return (
    <div style={styles.group} className="likert-group">
      {growthOptions.map((opt) => (
        <label key={opt.value} style={styles.option}>
          <input
            type="radio"
            name={question.id}
            value={opt.value}
            checked={value === opt.value}
            onChange={(e) => onChange(e.target.value)}
            required
          />
          <span>{opt.label}</span>
        </label>
      ))}
    </div>
  )
}

const styles = {
  group: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
    gap: 8,
  },
  option: {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    padding: '8px 10px',
    borderRadius: 8,
    border: '1px solid #e5e7eb',
    background: '#fff',
  },
}

export default LikertGrowthQuestion

