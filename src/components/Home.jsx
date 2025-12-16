import React, { useState, useEffect, memo } from 'react';
import ReactFlow, { 
  Background, 
  useNodesState, 
  useEdgesState, 
  MarkerType, 
  Handle, 
  Position 
} from 'reactflow';
import { Link, useNavigate } from 'react-router-dom'
import 'reactflow/dist/style.css';
import { Terminal, Cpu, ChevronRight, Code } from 'lucide-react';
import axios from 'axios'

// --- 1. Custom Node Design Component ---
const handleStyle = {
  opacity: 0,
  width: 1,
  height: 1,
  background: 'transparent',
  border: 'none',
};

const nodeStyle = {
  background: '#301dffff',
  border: '2px solid #301dffff',
  borderRadius: '8px',
  color: '#fff',
  padding: '6px 12px',
  textAlign: 'center',
  fontWeight: 'bold',
  minWidth: '140px', 
};

const labelStyle = {
  marginBottom: '8px',
  fontSize: '13px',
};

const barStyle = {
  width: '100%',
  height: '4px',
  background: 'rgba(255, 255, 255, 1)',
  borderRadius: '2px',
};

const CustomNodeDesign = memo(({ data }) => {
  const [isHovered, setIsHovered] = useState(false);

  const nodeHoverStyle = isHovered
    ? {
        background: '#ffffffff',
        color: '#301dffff',
        border: '2px solid #ffffffff',
        transition: '0.4s ease',
        cursor: 'pointer', 
      }
    : {};

  const barHoverStyle = isHovered
    ? {
        background: '#301dffff',
        width: '100%',
        height: '4px',
        borderRadius: '2px',
        transition: '0.4s ease',
      }
    : {};

  return (
    <div
      style={{ ...nodeStyle, ...nodeHoverStyle }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Handle
        type="target"
        position={Position.Top}
        style={{ ...handleStyle, left: '50%' }}
        isConnectable={false} // Disable connections in mini view
      />

      <div>
        <div style={labelStyle}>{data.label}</div>
        <div style={{ ...barStyle, ...barHoverStyle }}></div>
      </div>

      <Handle
        type="source"
        position={Position.Bottom}
        style={{ ...handleStyle, left: '50%' }}
        isConnectable={false} // Disable connections in mini view
      />
    </div>
  );
});

// --- 2. Roadmap Data & Configuration ---
const nodeTypes = {
  custom: CustomNodeDesign,
};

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

const defaultEdgeOptions = {
  type: 'default',
  animated: true, // Added animation for visual appeal on home page
  markerEnd: {
    type: MarkerType.ArrowClosed,
    color: 'white',
  },
  style: {
    strokeWidth: 2,
    stroke: 'rgba(255, 255, 255, 0.75)', // Slightly transparent for better blend
  },
};

// --- 3. Mini Roadmap Component ---
const MiniRoadmap = () => {
  const [nodes, , onNodesChange] = useNodesState(initialNodes);
  const [edges, , onEdgesChange] = useEdgesState(initialEdges);
  const navigate = useNavigate();

  const onNodeClick = () => {
    navigate('/roadmap')
  }

  useEffect(() => {
    const f1 = () => {
      const data = axios.delete('https://jsonplaceholder.typicode.com/posts/1')
      .then(res => console.log(res.data))
      .catch(err => console.log(err.message));
    }
    f1();
  },[])

  return (
    <div className="w-full h-full bg-[#1e1e1e] rounded-lg overflow-hidden">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        nodeTypes={nodeTypes}
        defaultEdgeOptions={defaultEdgeOptions}
        fitView
        fitViewOptions={{ padding: 0.1 }}
        nodesDraggable={false}
        nodesConnectable={false}
        zoomOnScroll={false}
        zoomOnPinch={false}
        panOnScroll={false}
        panOnDrag={false}
        preventScrolling={true}
        proOptions={{ hideAttribution: true }}
        onNodeClick={onNodeClick}
      >
        <Background 
            gap={24} 
            size={1} 
            color="#ffffff" 
            variant="dots" 
            className="opacity-20"
        />
      </ReactFlow>
      
    </div>
  );
};

// --- 4. Main Home Component ---
export default function App() {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div className="h-full bg-neutral-950 text-white font-sans selection:bg-blue-500 selection:text-white overflow-x-hidden flex flex-col md:flex-row">
      
      {/* Global Styles for Animations */}
      <style>{`
        @keyframes fade-in-up {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in-up 0.8s ease-out forwards;
        }
        .animate-delay-100 { animation-delay: 0.1s; }
        .animate-delay-200 { animation-delay: 0.2s; }
        
        /* React Flow Override for Dark Theme */
        .react-flow__edge-path {
            stroke: #60a5fa; /* Blue-400 equivalent */
        }

        ::-webkit-scrollbar {
            display: none;
        }

        * {
            -ms-overflow-style: none;
            scrollbar-width: none; 
        }
      `}</style>

      {/* Left Section: Content */}
      <div className="w-full md:w-1/2 flex flex-col justify-between px-18 md:px-24 lg:px-34 py-12 md:py-0 border-r border-neutral-800 bg-neutral-950 z-10 relative shadow-2xl">
        
        {/* Spacer to help center the middle content perfectly on desktop */}
        <div className="hidden md:block"></div>

        {/* Middle Content Wrapper: Expands to fill space, keeping content centered */}
        <div className="flex flex-col justify-center flex-1">
          
          {/* Main Heading */}
          {/* Changed mb-6 to mb-10 for more space below title */}
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight text-white mb-10 animate-fade-in opacity-0 animate-delay-100">
            <span className="text-red-400">Geek</span>
            <span className="text-green-400">code</span>
          </h1>

          {/* Subheading */}
          {/* Changed mb-10 to mb-14 for more space below subtitle */}
          <p className="text-xl md:text-2xl text-neutral-400 mb-14 max-w-lg leading-relaxed animate-fade-in opacity-0 animate-delay-200">
            A better way to prepare data structures & algorithms.
          </p>

          {/* Call to Action Button */}
          <div className="animate-fade-in opacity-0 animate-delay-200">
            <Link to={'/roadmap'}>
            <button
              onMouseEnter={() => setIsHovered(true)}
              onMouseLeave={() => setIsHovered(false)}
              className="group relative inline-flex items-center gap-3 px-6 py-4 bg-blue-600 hover:bg-white text-white text-lg font-semibold rounded-full transition-all duration-300 hover:text-blue-600 cursor-pointer"
            >
              <span>Go to Roadmap</span>
              <ChevronRight 
                className={`w-5 h-5 p-[0px] transition-transform duration-300 ${isHovered ? 'translate-x-2' : ''}`} 
              />
            </button>
            </Link>
          </div>
        </div>

        {/* Feature Highlights (Pinned to Bottom) */}
        <div className="w-full pb-8 md:pb-12 animate-fade-in opacity-0 animate-delay-200 pt-8">
          <div className="grid grid-cols-3 gap-6">
            <div className="flex flex-col gap-2 group">
              <Terminal className="w-6 h-6 text-yellow-400" />
              <span className="text-sm font-medium text-neutral-300">Live Editor</span>
            </div>
            <div className="flex flex-col gap-2 group">
              <Cpu className="w-6 h-6 text-green-400" />
              <span className="text-sm font-medium text-neutral-300">Optimized</span>
            </div>
            <div className="flex flex-col gap-2 group">
              <div className="w-6 h-6 flex items-center justify-center rounded-full border text-xs font-mono border-purple-300 text-purple-300">
                JS
              </div>
              <span className="text-sm font-medium text-neutral-300">Multi-lang</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right Section: Mini Roadmap Visualization */}
      <div className="w-full md:w-1/2 h-[500px] md:h-full bg-[#1e1e1e] relative overflow-hidden flex items-center justify-center">
        {/* Background Grid Pattern */}
        <div 
          className="absolute inset-0 opacity-20 pointer-events-none z-0"
          style={{
            backgroundImage: `linear-gradient(#333 1px, transparent 1px), linear-gradient(90deg, #333 1px, transparent 1px)`,
            backgroundSize: '40px 40px'
          }}
        />
        
        {/* React Flow Mini Map */}
        <div className="w-full h-full z-10">
            <MiniRoadmap />
        </div>
      </div>
    </div>
  );
}