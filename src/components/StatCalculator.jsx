import React, { useState, useMemo } from 'react'
import {
	BarChart,
	Bar,
	XAxis,
	YAxis,
	Tooltip,
	CartesianGrid,
	PieChart,
	Pie,
	Cell,
	Legend,
	ResponsiveContainer
} from 'recharts'

const COLORS = ['#4e79a7', '#f28e2b', '#e15759', '#76b7b2', '#59a14f', '#edc948', '#b07aa1', '#ff9da7']

function parseInput(input) {
	if (!input) return []
	return input
		.split(',')
		.map(s => s.trim())
		.filter(s => s !== '')
		.map(s => Number(s.replace(',', '.')))
		.filter(n => Number.isFinite(n))
}

export default function StatCalculator() {
	const [input, setInput] = useState('1,2,2,3,4')

	const numbers = useMemo(() => parseInput(input), [input])

	const stats = useMemo(() => {
		const n = numbers.length
		if (n === 0) {
			return {
				n: 0,
				sum: 0,
				mean: 0,
				median: 0,
				mode: ''
			}
		}
		const sum = numbers.reduce((a, b) => a + b, 0)
		const mean = sum / n
		const sorted = [...numbers].sort((a, b) => a - b)
		let median = 0
		if (n % 2 === 1) median = sorted[(n - 1) / 2]
		else median = (sorted[n / 2 - 1] + sorted[n / 2]) / 2
		const freqMap = new Map()
		for (const v of numbers) freqMap.set(v, (freqMap.get(v) || 0) + 1)
		let maxFreq = 0
		for (const [, c] of freqMap) if (c > maxFreq) maxFreq = c
		const modes = [...freqMap.entries()].filter(([v, c]) => c === maxFreq).map(([v]) => v)
		const modeStr = modes.join(', ')
		return {
			n,
			sum,
			mean,
			median,
			mode: modeStr
		}
	}, [numbers])

	const table = useMemo(() => {
		const n = numbers.length
		if (n === 0) return []
		const freq = new Map()
		for (const v of numbers) freq.set(v, (freq.get(v) || 0) + 1)
		const entries = [...freq.entries()].sort((a, b) => a[0] - b[0])
		let cumulative = 0
		return entries.map(([xj, nj], idx) => {
			cumulative += nj
			return {
				xj,
				nj,
				pj: nj / n,
				Nj: cumulative,
				xjTimesNj: xj * nj
			}
		})
	}, [numbers])

	const barData = table.map(row => ({ name: String(row.xj), nj: row.nj }))
	const pieData = table.map(row => ({ name: String(row.xj), value: row.nj }))

	const formatNum = v => {
		if (Number.isInteger(v)) return String(v)
		return Number(v.toFixed(4)).toString()
	}

	return (
		<div className="calculator">
			<div className="input-row">
				<label>Vstupní hodnoty (oddělené čárkou):</label>
				<input
					type="text"
					value={input}
					onChange={e => setInput(e.target.value)}
					placeholder="např. 1,2,2,3,4"
				/>
			</div>

			<div className="content">
				<section className="left">
					<div className="stats">
						<h2>Statistiky</h2>
						<div className="stat-grid">
							<div>Počet hodnot (n):</div>
							<div>{stats.n}</div>
							<div>Součet:</div>
							<div>{formatNum(stats.sum)}</div>
							<div>Aritmetický průměr:</div>
							<div>{formatNum(stats.mean)}</div>
							<div>Medián:</div>
							<div>{formatNum(stats.median)}</div>
							<div>Modus:</div>
							<div>{stats.mode}</div>
						</div>
					</div>

					<div className="table-wrap">
						<h2>Tabulka četností</h2>
						<table>
							<thead>
								<tr>
									<th>xj (hodnota)</th>
									<th>nj (četnost)</th>
									<th>pj (rel. četnost)</th>
									<th>Nj (kumul.)</th>
									<th>xj * nj</th>
								</tr>
							</thead>
							<tbody>
								{table.length === 0 ? (
									<tr>
										<td colSpan="5" style={{ textAlign: 'center' }}>
											Žádná data
										</td>
									</tr>
								) : (
									table.map((r, i) => (
										<tr key={i}>
											<td>{formatNum(r.xj)}</td>
											<td>{r.nj}</td>
											<td>{(r.pj * 100).toFixed(2)} %</td>
											<td>{r.Nj}</td>
											<td>{formatNum(r.xjTimesNj)}</td>
										</tr>
									))
								)}
							</tbody>
						</table>
					</div>
				</section>

				<section className="right">
					<div className="chart card">
						<h3>Sloupcový graf (četnosti)</h3>
						<div className="chart-inner">
							{barData.length === 0 ? (
								<div className="empty">Žádná data</div>
							) : (
								<ResponsiveContainer width="100%" height={220}>
									<BarChart data={barData}>
										<CartesianGrid strokeDasharray="3 3" />
										<XAxis dataKey="name" />
										<YAxis allowDecimals={false} />
										<Tooltip />
										<Bar dataKey="nj" fill="#4e79a7" />
									</BarChart>
								</ResponsiveContainer>
							)}
						</div>
					</div>

					<div className="chart card">
						<h3>Koláčový graf (rozložení)</h3>
						<div className="chart-inner">
							{pieData.length === 0 ? (
								<div className="empty">Žádná data</div>
							) : (
								<ResponsiveContainer width="100%" height={220}>
									<PieChart>
										<Pie data={pieData} dataKey="value" nameKey="name" outerRadius={80} label>
											{pieData.map((entry, idx) => (
												<Cell key={`cell-${idx}`} fill={COLORS[idx % COLORS.length]} />
											))}
										</Pie>
										<Legend />
										<Tooltip />
									</PieChart>
								</ResponsiveContainer>
							)}
						</div>
					</div>
				</section>
			</div>
		</div>
	)
}
