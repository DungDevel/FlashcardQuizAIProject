import './App.css';
import React from 'react';

function App({ children }) { 
  return (
    <div className="app-wrapper">
      {children}
    </div>
  );
}

export default App;