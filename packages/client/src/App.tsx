import { useState, useEffect } from 'react';

function App() {
  const [health, setHealth] = useState<{ status: string; timestamp: string } | null>(null);

  useEffect(() => {
    fetch('/api/health')
      .then(res => res.json())
      .then(data => setHealth(data))
      .catch(err => console.error('Failed to fetch health:', err));
  }, []);

  return (
    <div className="min-h-screen bg-background p-8">
      <h1 className="text-3xl font-bold text-primary mb-4">MongoDB Viewer</h1>
      {health ? (
        <p className="text-muted-foreground">
          Server status: <span className="text-green-500">{health.status}</span>
        </p>
      ) : (
        <p className="text-muted-foreground">Connecting to server...</p>
      )}
    </div>
  );
}

export default App;
