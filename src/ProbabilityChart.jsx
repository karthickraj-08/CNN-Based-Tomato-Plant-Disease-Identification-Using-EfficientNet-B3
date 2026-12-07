import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

export default function ProbabilityChart({ data }) {
  return (
    <div className="probability-chart" role="img" aria-label="Bar chart showing prediction probabilities for all five classes">
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 12, bottom: 4, left: 10 }}>
          <CartesianGrid stroke="#e8ece6" horizontal={false} />
          <XAxis type="number" domain={[0, 100]} tickFormatter={(value) => `${value}%`} tick={{ fill: '#8b958c', fontSize: 10 }} axisLine={false} tickLine={false} />
          <YAxis type="category" dataKey="name" width={100} tick={{ fill: '#47554a', fontSize: 11 }} axisLine={false} tickLine={false} />
          <Tooltip formatter={(value) => [`${value}%`, 'Probability']} cursor={{ fill: '#f0f5ee' }} />
          <Bar dataKey="probability" fill="#43885a" radius={[0, 5, 5, 0]} barSize={18} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
