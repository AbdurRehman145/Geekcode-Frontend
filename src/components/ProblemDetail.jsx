import { useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import Editor from "@monaco-editor/react";
import ReactMarkdown from 'react-markdown';

const ProblemDetail = () => {
  const { id } = useParams();
  const [problem, setProblem] = useState(null);
  const [activeTab, setActiveTab] = useState('Description');
  const [code, setCode] = useState("// Write your code here...");
  const [language, setLanguage] = useState('Cpp');
  const [submission, setSubmission] = useState(null);
  const [isPolling, setIsPolling] = useState(false);
  const [activeCaseTab, setActiveCaseTab] = useState(0);
  const [showResults, setShowResults] = useState(false);

  // Resize state (percentages)
  const [leftPanelWidth, setLeftPanelWidth] = useState(50);
  const [bottomPanelHeight, setBottomPanelHeight] = useState(40);

  // Fetch problem details on mount
  useEffect(() => {
    async function fetchProblem() {
      try {
        const res = await fetch(`http://localhost:3000/api/problems/${id}`);
        const data = await res.json();
        setProblem(data);
        if (data.starterCode && data.starterCode[language]) {
          setCode(data.starterCode[language]);
        }
      } catch (err) {
        console.error("Failed to fetch problem", err);
      }
    }
    fetchProblem();
  }, [id]);

  // Update code when language changes
  useEffect(() => {
    if (problem && problem.starterCode && problem.starterCode[language]) {
      setCode(problem.starterCode[language]);
    }
  }, [language, problem]);

  // Polling logic for submission status
  useEffect(() => {
    let intervalId;

    if (isPolling && submission?._id) {
      intervalId = setInterval(async () => {
        try {
          const res = await fetch(`http://localhost:3000/api/submissions/${submission._id}`);
          const data = await res.json();
          
          if (["Accepted", "Wrong Answer", "Time Limit Exceeded", "Error"].includes(data.status)) {
            setSubmission(data);
            setIsPolling(false);
            clearInterval(intervalId);
          } else {
            // Still Pending or Processing
            setSubmission(data);
          }
        } catch (err) {
          console.error("Polling error:", err);
          setIsPolling(false);
        }
      }, 2000); 
    }

    return () => clearInterval(intervalId);
  }, [isPolling, submission]);

  // --- Resize Handlers ---

  const startHorizontalResize = (e) => {
    e.preventDefault();
    const startX = e.clientX;
    const startWidth = leftPanelWidth;

    const onMouseMove = (moveEvent) => {
      const deltaX = moveEvent.clientX - startX;
      const deltaPercent = (deltaX / window.innerWidth) * 100;
      const newWidth = Math.min(Math.max(startWidth + deltaPercent, 20), 80);
      setLeftPanelWidth(newWidth);
    };

    const onMouseUp = () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
    };

    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  };

  const startVerticalResize = (e) => {
    e.preventDefault();
    const startY = e.clientY;
    const startHeight = bottomPanelHeight;

    const onMouseMove = (moveEvent) => {
      const deltaY = moveEvent.clientY - startY;
      const deltaPercent = (deltaY / window.innerHeight) * 100;
      const newHeight = Math.min(Math.max(startHeight - deltaPercent, 20), 80);
      setBottomPanelHeight(newHeight);
    };

    const onMouseUp = () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
    };

    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  };

  const handleSubmit = async () => {
    if (!problem) return;
    
    setShowResults(true);

    try {
      setIsPolling(true);
      setSubmission({ status: "Pending" }); 
      
      const payload = {
        problemId: id,
        language: language,
        code: code,
        status: "Pending",
        output: [],
        submittedAt: new Date()
      };

      const res = await fetch('http://localhost:3000/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const newSubmission = await res.json();
      setSubmission(newSubmission);
    } catch (err) {
      console.error("Submission failed", err);
      setIsPolling(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Accepted': return 'text-green-500';
      case 'Wrong Answer': return 'text-red-500';
      case 'Time Limit Exceeded': return 'text-yellow-500';
      case 'Error': return 'text-red-700';
      default: return 'text-gray-400';
    }
  };

  const isLoading = isPolling || (submission && (submission.status === 'Pending' || submission.status === 'Processing'));

  if (!problem) return <div className="min-h-screen bg-neutral-950 text-white flex items-center justify-center">Loading...</div>;

  return (
    <div className="flex h-full bg-neutral-950 text-gray-300 font-sans overflow-hidden select-none">
      
      {/* CSS with anti-aliasing fix for graininess */}
      <style>{`
        /* Loader Animation */
        @keyframes spin {
            to { transform: rotate(360deg); }
        }
        .custom-loader {
            width: 50px;
            height: 50px;
            border-radius: 50%;
            background: conic-gradient(#0000 10%, #ffffff);
            -webkit-mask: radial-gradient(farthest-side, #0000 calc(100% - 9px), #000 calc(100% - 8px));
            mask: radial-gradient(farthest-side, #0000 calc(100% - 9px), #000 calc(100% - 8px));
            animation: spin 1s infinite linear;
        }

        /* Custom Dark Scrollbar */
        ::-webkit-scrollbar {
          width: 8px;
          height: 8px;
        }
        ::-webkit-scrollbar-track {
          background: transparent; 
        }
        ::-webkit-scrollbar-thumb {
          background-color: #404040; /* neutral-700 */
          border-radius: 4px;
        }
        ::-webkit-scrollbar-thumb:hover {
          background-color: #525252; /* neutral-600 */
        }

        /* Firefox Support */
        * {
          scrollbar-width: thin;
          scrollbar-color: #404040 transparent;
        }
      `}</style>

      {/* Left Panel: Problem Description */}
      <div 
        className="flex flex-col bg-neutral-900 border-r border-neutral-800"
        style={{ width: `${leftPanelWidth}%` }}
      >
        {/* Tabs */}
        <div className="flex bg-neutral-900 border-b border-neutral-800 text-base">
          {['Description'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-3 hover:bg-neutral-800 ${activeTab === tab ? 'border-b-2 border-blue-500 text-white font-medium' : 'text-gray-400'}`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 scrollbar-thumb-neutral-700 scrollbar-track-transparent">
          <h1 className="text-2xl font-bold text-white mb-[18px]">{problem.title}</h1>
          <div className="flex gap-2 mb-4">
            <span className={`px-3 py-1 rounded-full text-xs font-medium bg-neutral-800 
              ${problem.difficulty === 'Easy' ? 'text-green-400' : problem.difficulty === 'Medium' ? 'text-yellow-400' : 'text-red-400'}`}>
              {problem.difficulty}
            </span>
          </div>

          <div className="prose prose-invert max-w-none text-gray-300">
            <ReactMarkdown>{problem.description}</ReactMarkdown>
            
            {/* Examples Rendering */}
            {problem.testCases && problem.testCases.length > 0 && (
               <div className="mt-8">
                 {problem.testCases.slice(0, 2).map((tc, idx) => (
                   <div key={idx} className="mb-6">
                     <h3 className="text-white font-semibold mb-2">Example {idx + 1}:</h3>
                     <div className="bg-neutral-800 rounded-lg p-4 border border-neutral-800 font-mono text-sm">
                       <div className="mb-2"><span className="text-neutral-500">Input:</span> {JSON.stringify(tc.input)}</div>
                       <div><span className="text-neutral-500">Output:</span> {JSON.stringify(tc.output)}</div>
                     </div>
                   </div>
                 ))}
               </div>
            )}

            {/* Prerequisites Rendering */}
            {problem.prerequisites && problem.prerequisites.length > 0 && (
              <div className="mt-8 pt-6 border-t border-neutral-800">
                <h3 className="text-white font-semibold mb-3">Prerequisites:</h3>
                <div className="flex flex-wrap gap-2">
                  {problem.prerequisites.map((prereq, idx) => (
                    <span key={idx} className="bg-neutral-800 text-gray-300 px-3 py-1 rounded-md text-sm border border-neutral-700 font-medium">
                      {prereq}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Resizer Handle (Horizontal) */}
      <div 
        className="w-1 bg-neutral-800 hover:bg-blue-500 cursor-col-resize transition-colors z-10"
        onMouseDown={startHorizontalResize}
      />

      {/* Right Panel: Code & Results */}
      <div 
        className="flex flex-col bg-[#1e1e1e]" 
        style={{ width: `${100 - leftPanelWidth}%` }}
      >
        
        {/* Top Half: Editor */}
        <div 
            className="flex flex-col"
            style={{ height: showResults ? `${100 - bottomPanelHeight}%` : '100%' }}
        >
            {/* Editor Toolbar */}
            <div className="flex justify-between items-center bg-neutral-900 p-2 border-b border-neutral-800 shrink-0">
                <select 
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="bg-neutral-800 text-sm rounded px-3 py-1.5 outline-none border border-neutral-700 cursor-pointer"
                >
                    <option value="Cpp">C++</option>
                    <option value="Python">Python</option>
                    <option value="Javascript">JavaScript</option>
                </select>

                <button 
                    onClick={() => {
                        if (isPolling) {
                            setIsPolling(false); 
                            setShowResults(false)
                        } else {
                            handleSubmit();
                        }
                    }}
                    // Removed disabled={isPolling} so it can be clicked to stop
                    className={`flex items-center gap-2 px-4 py-1.5 rounded text-[15px] font-medium transition-colors cursor-pointer text-white
                        ${isPolling ? 'bg-amber-600 hover:bg-amber-500' : 'bg-green-600 hover:bg-green-500'}`}
                >
                    {isPolling ? (
                        <>
                            {/* Pause Icon SVG */}
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                                <path fillRule="evenodd" d="M6.75 5.25a.75.75 0 0 1 .75-.75H9a.75.75 0 0 1 .75.75v13.5a.75.75 0 0 1-.75.75H7.5a.75.75 0 0 1-.75-.75V5.25Zm7.5 0A.75.75 0 0 1 15 4.5h1.5a.75.75 0 0 1 .75.75v13.5a.75.75 0 0 1-.75.75H15a.75.75 0 0 1-.75-.75V5.25Z" clipRule="evenodd" />
                            </svg>
                            Running
                        </>
                    ) : (
                        <>
                            {/* Play Icon SVG */}
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                                <path fillRule="evenodd" d="M4.5 5.653c0-.856.917-1.398 1.667-.986l11.54 6.348a1.125 1.125 0 0 1 0 1.971l-11.54 6.347a1.125 1.125 0 0 1-1.667-.985V5.653Z" clipRule="evenodd" />
                            </svg>
                            Submit
                        </>
                    )}
                </button>
            </div>

            {/* Monaco Editor */}
            <div className="flex-1 overflow-hidden">
                <Editor
                    height="100%"
                    theme="vs-dark"
                    language={language.toLowerCase() === 'cpp' ? 'cpp' : language.toLowerCase()}
                    value={code}
                    onChange={(value) => setCode(value)}
                    options={{
                    minimap: { enabled: false },
                    fontSize: 14,
                    scrollBeyondLastLine: false,
                    automaticLayout: true,
                    padding: { top: 10 }
                    }}
                />
            </div>
        </div>

        {/* Resizer Handle (Vertical) */}
        {showResults && (
            <div 
                className="h-1 bg-neutral-800 hover:bg-blue-500 cursor-row-resize transition-colors z-10 w-full"
                onMouseDown={startVerticalResize}
            />
        )}

        {/* Bottom Half: Results / Test Cases Panel */}
        {showResults && (
            <div 
                className="flex flex-col bg-neutral-900"
                style={{ height: `${bottomPanelHeight}%` }}
            >
                {/* Result Tabs & Close Button */}
                <div className="flex items-center justify-between pr-2 pl-4 bg-neutral-800 h-10 shrink-0 border-t border-neutral-800">
                    <div className="flex items-center gap-4 h-full">
                        <div className="flex items-center gap-2 text-base text-gray-300 font-medium">Test Result</div>
                    </div>
                    {/* Close Button */}
                    <button 
                        onClick={() => setShowResults(false)}
                        className="text-gray-400 hover:text-white transition-colors p-2 rounded hover:bg-neutral-700 cursor-pointer"
                        title="Close Result Panel"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Result Content */}
                <div className="flex-1 p-4 overflow-y-auto font-mono text-sm relative">
                    
                    {/* Loading State Overlay */}
                    {isLoading ? (
                        <div className="absolute inset-0 flex items-center justify-center bg-neutral-900 z-20">
                            <div className="custom-loader"></div>
                        </div>
                    ) : (
                        <div>
                            {/* Status Header */}
                            {(submission.status === 'Accepted' || submission.status === 'Wrong Answer' || submission.status === 'Time Limit Exceeded') && (
                                <div className="mb-4">
                                    <h2 
                                        className={`text-lg font-bold ${getStatusColor(submission.status)} mb-2`}
                                        style={{ fontFamily: 'Arial, sans-serif' }}
                                    >
                                        {submission.status}
                                    </h2>
                                    
                                    {/* Case Tabs with Dot Indicator */}
                                    <div className="flex gap-2 mb-4">
                                        {problem.testCases.map((_, idx) => (
                                            <button
                                                key={idx}
                                                onClick={() => setActiveCaseTab(idx)}
                                                className={`px-4 py-1.5 rounded transition-colors text-sm cursor-pointer flex items-center gap-2 ${
                                                    activeCaseTab === idx 
                                                    ? 'bg-neutral-700 text-white font-medium ' 
                                                    : 'bg-neutral-800 text-neutral-400 hover:bg-neutral-750'
                                                }`}
                                            >
                                                {/* Status Dot */}
                                                <div className={`w-2 h-2 rounded-full ${
                                                    submission.status === 'Accepted' ? 'bg-green-500' :
                                                    submission.status === 'Wrong Answer' ? (
                                                        submission.output && submission.output[idx] === JSON.stringify(problem.testCases[idx]?.output)
                                                        ? 'bg-green-500' : 'bg-red-500'
                                                    ) : 'bg-red-500'
                                                }`} />

                                                Case {idx + 1}
                                            </button>
                                        ))}
                                    </div>

                                    {/* Case Details */}
                                    <div className="space-y-4">
                                        <div className="group">
                                            <div className="text-sm text-neutral-500 mb-1">Input</div>
                                            <div className="bg-neutral-800 p-3 rounded text-gray-300">
                                                {JSON.stringify(problem.testCases[activeCaseTab]?.input)}
                                            </div>
                                        </div>
                                        
                                        <div className="group">
                                            <div className="text-sm text-neutral-500 mb-1">Output</div>
                                            <div className={`bg-neutral-800 p-3 rounded ${
                                                submission.output && JSON.stringify(submission.output[activeCaseTab]) === JSON.stringify(problem.testCases[activeCaseTab]?.output) 
                                                ? 'text-green-500' 
                                                : 'text-red-400'
                                            }`}>
                                                {submission.output && submission.output[activeCaseTab] !== undefined 
                                                    ? JSON.stringify(submission.output[activeCaseTab]) 
                                                    : "No output"}
                                            </div>
                                        </div>

                                        <div className="group">
                                            <div className="text-sm text-neutral-500 mb-1">Expected</div>
                                            <div className="bg-neutral-800 p-3 rounded text-green-400">
                                                {JSON.stringify(problem.testCases[activeCaseTab]?.output)}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        )}
      </div>
    </div>
  );
};

export default ProblemDetail;