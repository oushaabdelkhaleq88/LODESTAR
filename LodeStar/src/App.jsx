import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import GoogleMapLayout from './components/GoogleMapLayout';
import MapView2 from './components/mapview2';

export default function App() {
  const [activeSection, setActiveSection] = useState('hero');
  const [animatedCars, setAnimatedCars] = useState([]);

  // Generate animated cars for visualization
  useEffect(() => {
    const cars = Array.from({ length: 12 }, (_, i) => ({
      id: i,
      route: i % 4,
      delay: i * 0.3,
      color: ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b'][i % 4]
    }));
    setAnimatedCars(cars);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 text-white overflow-x-hidden">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-slate-950/80 backdrop-blur-lg border-b border-blue-500/20">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-3"
          >
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <span className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              LodeStar
            </span>
          </motion.div>
          
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex gap-8"
          >
            {['Solution', 'Technology', 'Impact'].map((item, i) => (
              <button 
                key={item}
                className="text-blue-200 hover:text-white transition-colors"
                style={{ animationDelay: `${i * 0.1}s` }}
              >
                {item}
              </button>
            ))}
          </motion.div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6 relative overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            {/* Left Content */}
            <div>
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
              >
                <div className="inline-block px-4 py-2 bg-blue-500/20 border border-blue-400/30 rounded-full mb-6">
                  <span className="text-blue-300 text-sm font-medium">ISEF 2025 Innovation</span>
                </div>
                
                <h1 className="text-6xl lg:text-7xl font-bold mb-6 leading-tight">
                  Stop Traffic
                  <br />
                  <span className="bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                    Before It Starts
                  </span>
                </h1>
                
                <p className="text-xl text-blue-200/80 mb-8 leading-relaxed">
                  The first AI system that prevents traffic jams instead of reacting to them. 
                  Intelligent route distribution powered by predictive behavior analysis.
                </p>

                <div className="flex gap-4">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="px-8 py-4 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl font-semibold shadow-lg shadow-blue-500/50 hover:shadow-blue-500/70 transition-shadow"
                  >
                    See the Demo
                  </motion.button>
                  
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="px-8 py-4 bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl font-semibold hover:bg-white/20 transition-colors"
                  >
                    Learn More
                  </motion.button>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-6 mt-12 pt-12 border-t border-blue-400/20">
                  {[
                    { value: '70%', label: 'Less Congestion' },
                    { value: '45%', label: 'Time Saved' },
                    { value: '60%', label: 'Lower Emissions' }
                  ].map((stat, i) => (
                    <motion.div
                      key={stat.label}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.5 + i * 0.1 }}
                    >
                      <div className="text-3xl font-bold text-blue-400">{stat.value}</div>
                      <div className="text-sm text-blue-200/60 mt-1">{stat.label}</div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            </div>

            {/* Right - Traffic Visualization */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1 }}
              className="relative h-[600px] z-10"
            >
              <GoogleMapLayout />
            </motion.div>
          </div>
        </div>

        {/* Background Elements */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10">
          <motion.div
            animate={{ 
              scale: [1, 1.2, 1],
              opacity: [0.3, 0.5, 0.3]
            }}
            transition={{ 
              duration: 8,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            className="absolute top-20 right-20 w-96 h-96 bg-blue-500/30 rounded-full blur-3xl"
          />
          <motion.div
            animate={{ 
              scale: [1.2, 1, 1.2],
              opacity: [0.3, 0.5, 0.3]
            }}
            transition={{ 
              duration: 10,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            className="absolute bottom-20 left-20 w-96 h-96 bg-purple-500/30 rounded-full blur-3xl"
          />
        </div>
      </section>

      {/* Problem Section */}
      <section className="py-20 px-6 relative">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <h2 className="text-5xl font-bold mb-6">
              The Problem with
              <span className="bg-gradient-to-r from-red-400 to-orange-400 bg-clip-text text-transparent"> Current Solutions</span>
            </h2>
            <p className="text-xl text-blue-200/70 max-w-3xl mx-auto">
              Google Maps and Waze react to traffic. By the time they reroute you, the jam has already formed.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-12">
            {/* Traditional Approach */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="bg-gradient-to-br from-red-500/10 to-orange-500/10 p-8 rounded-2xl border border-red-400/30"
            >
              <div className="w-16 h-16 bg-red-500/20 rounded-xl flex items-center justify-center mb-6">
                <svg className="w-8 h-8 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold mb-4 text-red-300">Reactive Navigation</h3>
              <ul className="space-y-3 text-blue-200/80">
                <li className="flex items-start gap-3">
                  <span className="text-red-400 mt-1">✗</span>
                  <span>Everyone gets the same "fastest route"</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-red-400 mt-1">✗</span>
                  <span>Traffic jams form before action is taken</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-red-400 mt-1">✗</span>
                  <span>Rerouting happens too late</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-red-400 mt-1">✗</span>
                  <span>No behavior prediction or learning</span>
                </li>
              </ul>
            </motion.div>

            {/* FlowAI Approach */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="bg-gradient-to-br from-blue-500/10 to-purple-500/10 p-8 rounded-2xl border border-blue-400/30"
            >
              <div className="w-16 h-16 bg-blue-500/20 rounded-xl flex items-center justify-center mb-6">
                <svg className="w-8 h-8 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold mb-4 text-blue-300">Predictive Distribution</h3>
              <ul className="space-y-3 text-blue-200/80">
                <li className="flex items-start gap-3">
                  <span className="text-green-400 mt-1">✓</span>
                  <span>AI learns behavior patterns of every user</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-green-400 mt-1">✓</span>
                  <span>Predicts congestion before it happens</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-green-400 mt-1">✓</span>
                  <span>Distributes traffic across multiple routes (30/30/30/10)</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-green-400 mt-1">✓</span>
                  <span>Prevents jams rather than reacting to them</span>
                </li>
              </ul>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Lodestar Map Section */}
      <section className="py-20 px-6 relative">
        <div className="max-w-7xl h-[1200px] mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <h2 className="text-5xl font-bold mb-6">
              The <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">LodeStar</span> Advantage
            </h2>
            <p className="text-xl text-blue-200/70 max-w-3xl mx-auto">
              See how LodeStar's predictive routing keeps Cairo moving freely.
            </p>
          </motion.div>
          <div className="h-[600px] z-10">
            <MapView2 />
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 px-6 bg-gradient-to-b from-transparent to-blue-950/30">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-5xl font-bold mb-6">
              How <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">LodeStar</span> Works
            </h2>
            <p className="text-xl text-blue-200/70 max-w-3xl mx-auto">
              A three-step intelligent system that keeps traffic moving
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                title: 'Learn Behavior',
                description: 'AI tracks and learns every user\'s travel patterns, destinations, and route preferences over time',
                icon: 'M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z'
              },
              {
                step: '02',
                title: 'Predict Congestion',
                description: 'Analyzes community-wide patterns to forecast where traffic jams will form before they happen',
                icon: 'M13 10V3L4 14h7v7l9-11h-7z'
              },
              {
                step: '03',
                title: 'Smart Distribution',
                description: 'Distributes users across multiple optimal routes (30/30/30/10) to balance traffic flow perfectly',
                icon: 'M4 6h16M4 10h16M4 14h16M4 18h16'
              }
            ].map((item, i) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.2 }}
                className="relative"
              >
                <div className="bg-gradient-to-br from-blue-500/10 to-purple-500/10 p-8 rounded-2xl border border-blue-400/30 hover:border-blue-400/50 transition-colors h-full">
                  <div className="text-6xl font-bold text-blue-500/20 mb-4">{item.step}</div>
                  <div className="w-16 h-16 bg-blue-500/20 rounded-xl flex items-center justify-center mb-6">
                    <svg className="w-8 h-8 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={item.icon} />
                    </svg>
                  </div>
                  <h3 className="text-2xl font-bold mb-4">{item.title}</h3>
                  <p className="text-blue-200/70">{item.description}</p>
                </div>
                
                {i < 2 && (
                  <div className="hidden md:block absolute top-1/2 -right-4 w-8 h-0.5 bg-gradient-to-r from-blue-400 to-transparent" />
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Impact Section */}
      <section className="py-20 px-6">
        <div className="max-w-7xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="bg-gradient-to-br from-blue-500/10 to-purple-500/10 p-12 rounded-3xl border border-blue-400/30"
          >
            <h2 className="text-5xl font-bold mb-6">
              Built for <span className="bg-gradient-to-r from-green-400 to-blue-400 bg-clip-text text-transparent">Egypt</span>, Ready for the World
            </h2>
            <p className="text-xl text-blue-200/70 max-w-3xl mx-auto mb-12">
              Cairo's traffic costs billions annually in lost productivity and pollution. LodeStar transforms chaos into coordination.
            </p>
            
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-12 py-5 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl font-bold text-lg shadow-2xl shadow-blue-500/50"
            >
              Experience the Future of Traffic
            </motion.button>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 border-t border-blue-400/20">
        <div className="max-w-7xl mx-auto text-center text-blue-200/60">
          <p className="mb-2">LodeStar - ISEF 2025 Innovation Project</p>
          <p className="text-sm">Preventing tomorrow's traffic jams today</p>
        </div>
      </footer>
    </div>
  );
}