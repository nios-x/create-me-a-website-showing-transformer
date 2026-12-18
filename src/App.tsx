import { useEffect } from "react"
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom"
import Layout from "./components/Layout"
import ArchitectureExplorer from "./pages/ArchitectureExplorer"
import AttentionSandbox from "./pages/AttentionSandbox"
import ModelZoo from "./pages/ModelZoo"

/** Start every route at the top, the way a multi-page site behaves. */
function ScrollToTop() {
	const { pathname } = useLocation()
	useEffect(() => {
		window.scrollTo(0, 0)
	}, [pathname])
	return null
}

// The deployment is served from a sub-path; Vite exposes it as BASE_URL.
const basename = import.meta.env.BASE_URL.replace(/\/$/, "") || "/"

export default function App() {
	return (
		<BrowserRouter basename={basename}>
			<ScrollToTop />
			<Layout>
				<Routes>
					<Route path="/" element={<ArchitectureExplorer />} />
					<Route path="/sandbox" element={<AttentionSandbox />} />
					<Route path="/models" element={<ModelZoo />} />
					<Route path="*" element={<ArchitectureExplorer />} />
				</Routes>
			</Layout>
		</BrowserRouter>
	)
}
