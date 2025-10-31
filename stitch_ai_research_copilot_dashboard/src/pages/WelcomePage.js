import React from 'react';
import { useNavigate } from 'react-router-dom';
import LiquidEther from '../assets/js/welcome-animations.js';

// Pull in your empty CSS/JS so they're part of the bundle
import '../assets/css/welcome.css';

const WelcomePage = () => {
	const navigate = useNavigate();

	return (
		<div className="relative min-h-screen overflow-hidden bg-black text-white">
			<div style={{ width: '100%', height: '100%', position: 'absolute', top: 0, left: 0 }}>
				<LiquidEther
					colors={['#5227FF', '#FF9FFC', '#B19EEF']}
					mouseForce={20}
					cursorSize={100}
					isViscous={false}
					viscous={30}
					iterationsViscous={32}
					iterationsPoisson={32}
					resolution={0.5}
					isBounce={false}
					autoDemo={true}
					autoSpeed={0.5}
					autoIntensity={2.2}
					takeoverDuration={0.25}
					autoResumeDelay={3000}
					autoRampDuration={0.6}
				/>
			</div>

			<div className="relative z-10 flex min-h-screen items-center justify-center">
				<div className="mx-auto max-w-3xl px-6 text-center">
					<h1 className="text-4xl font-bold sm:text-6xl">AI Research Copilot</h1>
					<p className="mt-4 text-lg text-gray-300">
						Your intelligent companion for exploring cutting-edge research. Harness the power of AI to search, analyze, and synthesize insights from millions of academic papers—all in one place.
					</p>
					<div className="mt-8">
						<button
							onClick={() => navigate('/research')}
							className="rounded-lg bg-gradient-to-r from-purple-600 to-blue-600 px-6 py-3 font-semibold shadow-lg hover:opacity-90 focus:outline-none"
						>
							Get Started
						</button>
					</div>
				</div>
			</div>
		</div>
	);
};

export default WelcomePage;

