import React from 'react'
import StatCalculator from './components/StatCalculator'

export default function App() {
	return (
		<div className="app">
			<header>
				<h1>Statistická kalkulačka</h1>
			</header>
			<main>
				<StatCalculator />
			</main>
			<footer>
				<p>Vite + React statistická kalkulačka</p>
			</footer>
		</div>
	)
}
