import { useEffect } from 'react';
import Dashboard from './components/Dashboard/Dashboard';
import dataSimulator from './services/dataSimulator';

function App() {
  useEffect(() => {
    // Test the data simulator
    const testData = dataSimulator.generateData();
    console.log('Test data:', testData);
    
    const interval = setInterval(() => {
      const data = dataSimulator.generateData();
      console.log('Live data:', data);
    }, 2000);
    
    return () => clearInterval(interval);
  }, []);

  return <Dashboard />;
}

export default App;