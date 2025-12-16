// src/components/roadmap.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { Link } from "react-router-dom";
import {
  ReactFlow,
  Background,
  addEdge,
  useNodesState,
  useEdgesState,
  MarkerType,
} from '@xyflow/react';

import '@xyflow/react/dist/style.css';

import CustomNodeDesign from './customNodeDesgin';

const initialNodes = [
  { id: '1', type: 'custom', position: { x: 300, y: 0 }, data: { label: 'Array' }, draggable: false },
  { id: '2', type: 'custom', position: { x: 200, y: 155 }, data: { label: 'Two Pointers' }, draggable: false },
  { id: '3', type: 'custom', position: { x: 400, y: 155 }, data: { label: 'Stack' }, draggable: false },
  { id: '4', type: 'custom', position: { x: 50, y: 330 }, data: { label: 'Linked List' }, draggable: false },
  { id: '5', type: 'custom', position: { x: 250, y: 330 }, data: { label: 'Sliding Window' }, draggable: false },
  { id: '6', type: 'custom', position: { x: 450, y: 330 }, data: { label: 'Binary Search' }, draggable: false },
  { id: '7', type: 'custom', position: { x: 250, y: 485 }, data: { label: 'Tree' }, draggable: false },
  { id: '8', type: 'custom', position: { x: 150, y: 640 }, data: { label: 'Backtracking' }, draggable: false },
  { id: '9', type: 'custom', position: { x: 350, y: 640 }, data: { label: 'Heap' }, draggable: false }
];

const initialEdges = [
  { id: 'e1-2', source: '1', target: '2', type: 'default' },
  { id: 'e1-3', source: '1', target: '3', type: 'default' },
  { id: 'e2-4', source: '2', target: '4', type: 'default' },
  { id: 'e2-5', source: '2', target: '5', type: 'default' },
  { id: 'e3-6', source: '2', target: '6', type: 'default' },
  { id: 'e4-7', source: '4', target: '7', type: 'default' },
  { id: 'e5-7', source: '5', target: '7', type: 'default' },
  { id: 'e6-7', source: '6', target: '7', type: 'default' },
  { id: 'e7-8', source: '7', target: '8', type: 'default' },
  { id: 'e7-9', source: '7', target: '9', type: 'default' },
];

const nodeTypes = {
  custom: CustomNodeDesign,
};

const defaultEdgeOptions = {
  type: 'default',
  animated: true,
  markerEnd: {
    type: MarkerType.ArrowClosed,
    color: 'white',
  },
  style: {
    strokeWidth: 2,
    stroke: 'white',
  },
};

const Roadmap = () => {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  const [problems, setProblems] = useState([]);
  const [filteredProblems, setFilteredProblems] = useState([]);
  const [modalState, setModalState] = useState(false);
  const [currentCategory, setCurrentCategory] = useState('');

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch('http://localhost:3000/api/problems');
        const data = await res.json();
        setProblems(data);
      } catch (error) {
        console.error("Failed to fetch problems", error);
      }
    }
    fetchData();
  }, [])

  // Handle Escape Key to close modal
  useEffect(() => {
    const handleEsc = (event) => {
      if (event.key === 'Escape') {
        setModalState(false);
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => {
      window.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const onConnect = useCallback(
    (params) => setEdges((eds) => addEdge(params, eds)),
    [setEdges],
  );

  const handleNodeClick = (event, node) => {
    setModalState(true);
    const category = node.data.label;
    setCurrentCategory(category);
    const problemsFiltered = problems.filter((problem) => problem.category == category);
    setFilteredProblems(problemsFiltered);
  }

  return (
    <div style={{ width: '100%', height: '100%', background: '#1f1f1f' }}>
      <ReactFlow
        className="custom-flow"
        panOnDrag={true}
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        fitView
        nodeTypes={nodeTypes}
        defaultEdgeOptions={defaultEdgeOptions}
        onNodeClick={handleNodeClick}
      >
        <Background gap={16} size={1} color="#ffffffda" variant="dots" />
      </ReactFlow>

      {/* FULL SCREEN MODAL */}
      {modalState && (
        <div className="fixed inset-0 z-50 flex flex-col bg-[#1a1a1a] text-gray-200 overflow-y-auto animate-in fade-in duration-200">
          
         
          <div className="absolute top-6 right-6">
            <button
              onClick={() => setModalState(false)}
              className="bg-pink-100 hover:bg-pink-200 cursor-pointer text-red-500 text-sm font-bold py-2 px-4 rounded shadow-sm transition-colors"
            >
              ESC
            </button>
          </div>

          <div className="w-full min-h-full flex flex-col pt-16 px-4 pb-12">
            
            {/* Header Section */}
            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold text-white mb-[20px]">{currentCategory || 'Category'}</h1>
              <p className="text-gray-400 text-sm mb-4">(0 / {filteredProblems.length})</p>
              
              {/* Progress Bar */}
              <div className="w-full max-w-md mx-auto h-1.5 bg-gray-700 rounded-full overflow-hidden">
                <div className="h-full bg-green-500 w-0"></div>
              </div>
            </div>

            {/* Problems Table */}
            <div className="w-full mt-auto">
              <div className="grid grid-cols-12 gap-4 text-base font-bold text-gray-400 uppercase border-b border-gray-700 pb-2 mb-2 px-4">
                <div className="col-span-1 text-center">Status</div>
                <div className="col-span-8">Problem</div>
                <div className="col-span-2 text-center">Difficulty</div>
              </div>

              <div className="space-y-1">
                {filteredProblems.length > 0 ? filteredProblems.map((problem, index) => (
                  <div
                    key={problem._id || index}
                    className="grid grid-cols-12 gap-6 items-center cursor-pointer bg-[#1f1f1f] hover:bg-[#2a2a2a] transition-colors rounded-lg py-5 px-6 border border-transparent"

                  >
                    {/* Status Checkbox */}
                    <div className="col-span-1 flex justify-center">
                      <input 
                        type="checkbox" 
                        className="w-5 h-5 rounded border-gray-600 bg-gray-800 checked:bg-green-500 cursor-pointer transition" 
                      />
                    </div>

                    {/* Problem Title */}
                    <div className="col-span-8">
                      <Link to={`/problems/${problem._id}`} className="text-lg text-gray-200 hover:text-blue-400 font-medium flex items-center gap-2 transition">
                        {problem.title}
                        {/* External Link Icon */}
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 text-gray-500">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
                        </svg>
                      </Link>
                    </div>

                    {/* Difficulty */}
                    <div className="col-span-2 text-center text-base font-medium">
                      <span
                        className={
                          problem.difficulty === "Easy"
                            ? "text-green-500"
                            : problem.difficulty === "Medium"
                            ? "text-yellow-500"
                            : "text-red-500"
                        }
                      >
                        {problem.difficulty}
                      </span>
                    </div>
                  </div>
                )) : (
                    // Empty State to visualize the layout even without data
                   [1,2,3].map(i => (
                    <div key={i} className="grid grid-cols-12 gap-4 items-center bg-[#1f1f1f] py-3 px-4 border border-transparent opacity-50">
                        <div className="col-span-12 text-center text-gray-500">No problems found for this category (or DB not connected)</div>
                    </div>
                   ))
                )}
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
};

export default Roadmap;