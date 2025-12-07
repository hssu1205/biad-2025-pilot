const options = [
  { value: '1', label: '전혀 그렇지 않다' },
  { value: '2', label: '그렇지 않다' },
  { value: '3', label: '보통이다' },
  { value: '4', label: '그렇다' },
  { value: '5', label: '매우 그렇다' },
]

const LikertQuestion = ({ question, value, onChange }) => {
  return (
    <div style={styles.group} className="likert-group">
      {options.map((opt) => (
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
    gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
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

export default LikertQuestion
