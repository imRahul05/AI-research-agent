// import { useState } from 'react';
// import './App.css';

// function App() {
//   const [query, setQuery] = useState('');
//   const [result, setResult] = useState(null); // Changed to null to store both answer and thinkingProcess
//   const [isLoading, setIsLoading] = useState(false);
//   const API_URL = import.meta.env.VITE_API_URL;
//   console.log('API_URL:', API_URL);

//   const handleResearch = async () => {
//     if (!query) {
//       alert('Please enter a research topic.');
//       return;
//     }
//     setIsLoading(true);
//     setResult(null);

//     try {
//       const response = await fetch(`${API_URL}/research`, {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//         },
//         body: JSON.stringify({ query: query }),
//       });

//       const data = await response.json();
//       setResult(data); // Store the full response (answer and thinkingProcess)
//     } catch (error) {
//       console.error('Error fetching research:', error);
//       setResult({ answer: 'Failed to get results. Please check the console.', thinkingProcess: [] });
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   return (
//     <div className="container mx-auto p-4">
//       <h1 className="text-2xl font-bold mb-4">Automated Research Agent 🤖</h1>
//       <div className="input-group flex mb-4">
//         <input
//           type="text"
//           value={query}
//           onChange={(e) => setQuery(e.target.value)}
//           placeholder="Enter a research topic..."
//           className="border p-2 rounded mr-2 flex-grow"
//         />
//         <button
//           onClick={handleResearch}
//           disabled={isLoading}
//           className="py-2 px-4 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:bg-blue-300"
//         >
//           {isLoading ? 'Researching...' : 'Start Research'}
//         </button>
//       </div>
//       {result && (
//         <div className="results">
//           <h2 className="text-xl font-semibold mb-2">Agent Thinking Process</h2>
//           <div className="thinking-process mb-4">
//             {result.thinkingProcess && result.thinkingProcess.length > 0 ? (
//               <ul className="list-disc pl-5">
//                 {result.thinkingProcess.map((step, index) => (
//                   <li key={index} className="mb-2">
//                     <strong>{step.step}:</strong>{' '}
//                     {step.step === 'Observation' ? (
//                       <pre className="bg-gray-100 p-2 rounded">{step.content}</pre>
//                     ) : (
//                       <span>{step.content}</span>
//                     )}
//                   </li>
//                 ))}
//               </ul>
//             ) : (
//               <p>No thinking process available.</p>
//             )}
//           </div>
//           <h2 className="text-xl font-semibold mb-2">Final Answer</h2>
//           <pre className="bg-gray-100 p-4 rounded">{result.answer}</pre>
//         </div>
//       )}
//     </div>
//   );
// }

// export default App;


import { useState } from 'react';
import './App.css';

function App() {
  const [query, setQuery] = useState('');
  const [result, setResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const API_URL = import.meta.env.VITE_API_URL;
  console.log('API_URL:', API_URL);

  const handleResearch = async () => {
    if (!query) {
      alert('Please enter a research topic.');
      return;
    }
    setIsLoading(true);
    setResult(null);

    try {
      const response = await fetch(`${API_URL}/research`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ query: query }),
      });

      const data = await response.json();
      setResult(data);
    } catch (error) {
      console.error('Error fetching research:', error);
      setResult({ answer: 'Failed to get results. Please check the console.', thinkingProcess: [] });
    } finally {
      setIsLoading(false);
    }
  };

  // Render answer with clickable citation links
  const renderAnswerWithCitations = (answer) => {
    const parts = answer.split(/(\[\d+\]\([^)]+\))/g);
    return parts.map((part, index) => {
      const match = part.match(/\[(\d+)\]\(([^)]+)\)/);
      if (match) {
        const citationNumber = match[1];
        const url = match[2];
        return (
          <sup key={index}>
            <a href={url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
              [{citationNumber}]
            </a>
          </sup>
        );
      }
      return <span key={index}>{part}</span>;
    });
  };

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Automated Research Agent 🤖</h1>
      <div className="input-group flex mb-4">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Enter a research topic..."
          className="border p-2 rounded mr-2 flex-grow"
        />
        <button
          onClick={handleResearch}
          disabled={isLoading}
          className="py-2 px-4 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:bg-blue-300"
        >
          {isLoading ? 'Researching...' : 'Start Research'}
        </button>
      </div>
      {result && (
        <div className="results">
          <h2 className="text-xl font-semibold mb-2">Agent Thinking Process</h2>
          <div className="thinking-process mb-4">
            {result.thinkingProcess && result.thinkingProcess.length > 0 ? (
              <ul className="list-disc pl-5">
                {result.thinkingProcess.map((step, index) => (
                  <li key={index} className="mb-2">
                    <strong>{step.step}:</strong>{' '}
                    {step.step === 'Observation' ? (
                      <pre className="bg-gray-100 p-2 rounded text-sm">{step.content}</pre>
                    ) : (
                      <span>{step.content}</span>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p>No thinking process available.</p>
            )}
          </div>
          <h2 className="text-xl font-semibold mb-2">Final Answer</h2>
          <div className="bg-gray-100 p-4 rounded">
            {renderAnswerWithCitations(result.answer)}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;