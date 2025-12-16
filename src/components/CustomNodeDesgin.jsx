import React, { memo, useState } from 'react';
import { Handle, Position } from '@xyflow/react';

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
  minWidth: '150px',
};


const labelStyle = {
  marginBottom: '8px', 
  fontSize: '14px',
};


const barStyle = {
  width: '100%',
  height: '4px',
  background: 'rgba(255, 255, 255, 1)', 
  borderRadius: '2px',
};



const CustomNodeDesign = ({ data }) => {
  const [isHovered, setIsHovered] = useState(false);

  const nodeHoverStyle = isHovered
    ? { background: '#ffffffff', color: '#301dffff',  border: '2px solid #ffffffff', transition: '0.4s ease', cursor: 'pointer' }
    : {};

  const barHoverStyle = isHovered
    ? { background: '#301dffff', width: '100%', height: '4px', borderRadius: '2px', transition: '0.4s ease' }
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
        isConnectable={true} 
      />

      <div>
        <div style={labelStyle}>{data.label}</div>
        <div style={{...barStyle, ...barHoverStyle}}></div>
      </div>

      <Handle 
        type="source" 
        position={Position.Bottom} 
        style={{ ...handleStyle, left: '50%' }} 
        isConnectable={true} 
      />
    </div>
  );
};

export default memo(CustomNodeDesign);