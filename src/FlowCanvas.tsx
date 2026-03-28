import React, { useState, useRef, useEffect, useMemo } from 'react';
import { motion, useMotionValue, useTransform } from 'motion/react';
import { 
  Play, 
  Save, 
  Share2, 
  MoreVertical, 
  Plus, 
  Minus, 
  Maximize, 
  Hand, 
  MousePointer2, 
  PlusSquare, 
  Share, 
  StickyNote,
  Database,
  Cloud,
  Settings,
  Zap,
  LogIn,
  BarChart3,
  HardDrive
} from 'lucide-react';
import { NodeData, Connection, HandleType } from './types';

const INITIAL_NODES: NodeData[] = [
  {
    id: 'node-1',
    type: 'trigger',
    title: 'User Auth Request',
    description: 'Incoming authentication packet from primary mobile client.',
    image: 'https://picsum.photos/seed/auth/400/225',
    position: { x: 100, y: 300 },
  },
  {
    id: 'node-2',
    type: 'processing',
    title: 'Main Processing',
    metrics: [
      { label: 'Latencies', value: '0.04ms', color: 'text-emerald-400' },
      { label: 'Concurrency', value: '12k/s', color: 'text-indigo-400' },
    ],
    status: 'active',
    position: { x: 500, y: 320 },
  },
  {
    id: 'node-3',
    type: 'storage',
    title: 'Storage',
    metrics: [
      { label: 'Efficiency', value: '98.2%', color: 'text-orange-400' },
    ],
    position: { x: 950, y: 220 },
  },
  {
    id: 'node-4',
    type: 'analytics',
    title: 'Analytics',
    description: 'Telemetry sink for real-time visualization pipelines.',
    position: { x: 550, y: 650 },
  },
];

const INITIAL_CONNECTIONS: Connection[] = [
  { id: 'c1', sourceId: 'node-1', sourceHandle: 'right', targetId: 'node-2', targetHandle: 'left' },
  { id: 'c2', sourceId: 'node-2', sourceHandle: 'right', targetId: 'node-3', targetHandle: 'left' },
  { id: 'c3', sourceId: 'node-2', sourceHandle: 'bottom', targetId: 'node-4', targetHandle: 'top' },
];

const HANDLE_SIZE = 12;
const NODE_WIDTH = 280;

export default function FlowCanvas() {
  const [nodes, setNodes] = useState<NodeData[]>(INITIAL_NODES);
  const [connections, setConnections] = useState<Connection[]>(INITIAL_CONNECTIONS);
  const [zoom, setZoom] = useState(1);
  const [canvasOffset, setCanvasOffset] = useState({ x: 0, y: 0 });
  const canvasRef = useRef<HTMLDivElement>(null);

  const handleCanvasDrag = (_: any, info: any) => {
    setCanvasOffset(prev => ({
      x: prev.x + info.delta.x,
      y: prev.y + info.delta.y
    }));
  };

  const handleWheel = (e: React.WheelEvent) => {
    // If ctrl is pressed, zoom. Otherwise, scroll.
    if (e.ctrlKey) {
      const delta = e.deltaY > 0 ? -0.1 : 0.1;
      setZoom(z => Math.min(Math.max(z + delta, 0.2), 3));
    } else {
      setCanvasOffset(prev => ({
        x: prev.x - e.deltaX,
        y: prev.y - e.deltaY
      }));
    }
  };

  const handleNodeDrag = (id: string, info: any) => {
    setNodes(prev => prev.map(node => 
      node.id === id 
        ? { ...node, position: { x: node.position.x + info.delta.x, y: node.position.y + info.delta.y } }
        : node
    ));
  };

  const getHandlePosition = (node: NodeData, handle: HandleType) => {
    const { x, y } = node.position;
    // These offsets are based on the CSS dimensions of the cards
    // Trigger: w-64 (256px), Processing: w-80 (320px), etc.
    // For simplicity, let's assume standard widths or calculate based on type
    const width = node.type === 'processing' ? 320 : 256;
    const height = node.type === 'trigger' ? 340 : node.type === 'processing' ? 220 : node.type === 'storage' ? 180 : 160;

    switch (handle) {
      case 'top': return { x: x + width / 2, y: y };
      case 'bottom': return { x: x + width / 2, y: y + height };
      case 'left': return { x: x, y: y + height / 2 };
      case 'right': return { x: x + width, y: y + height / 2 };
    }
  };

  const renderConnections = () => {
    return connections.map(conn => {
      const sourceNode = nodes.find(n => n.id === conn.sourceId);
      const targetNode = nodes.find(n => n.id === conn.targetId);
      if (!sourceNode || !targetNode) return null;

      const start = getHandlePosition(sourceNode, conn.sourceHandle);
      const end = getHandlePosition(targetNode, conn.targetHandle);

      // Bezier curve calculation
      const dx = Math.abs(end.x - start.x) * 0.5;
      const dy = Math.abs(end.y - start.y) * 0.5;
      
      let p1x = start.x;
      let p1y = start.y;
      let p2x = end.x;
      let p2y = end.y;

      if (conn.sourceHandle === 'right') p1x += dx;
      if (conn.sourceHandle === 'left') p1x -= dx;
      if (conn.sourceHandle === 'bottom') p1y += dy;
      if (conn.sourceHandle === 'top') p1y -= dy;

      if (conn.targetHandle === 'right') p2x += dx;
      if (conn.targetHandle === 'left') p2x -= dx;
      if (conn.targetHandle === 'bottom') p2y += dy;
      if (conn.targetHandle === 'top') p2y -= dy;

      const d = `M ${start.x} ${start.y} C ${p1x} ${p1y}, ${p2x} ${p2y}, ${end.x} ${end.y}`;

      return (
        <g key={conn.id}>
          <path
            d={d}
            fill="none"
            stroke="url(#line-gradient)"
            strokeWidth="2"
            className="flow-line opacity-60"
          />
          <circle cx={start.x} cy={start.y} r="4" fill="#4fdbc8" />
          <circle cx={end.x} cy={end.y} r="4" fill="#c0c1ff" />
        </g>
      );
    });
  };

  return (
    <div 
      className="w-full h-screen bg-[#0b1326] overflow-hidden relative font-sans text-[#dae2fd]"
      onWheel={handleWheel}
    >
      {/* Header (Z-50) */}
      <header className="absolute top-0 left-0 right-0 z-50 px-6 py-4 flex justify-between items-center bg-[#0b1326]/80 backdrop-blur-xl border-b border-[#464554]/20">
        <div className="flex items-center space-x-8">
          <span className="text-lg font-black tracking-[0.2em] uppercase">FlowNode</span>
          <nav className="hidden md:flex items-center space-x-6 text-sm">
            <a className="text-[#c7c4d7] hover:text-[#dae2fd] transition-colors" href="#">Project</a>
            <a className="text-[#c0c1ff] border-b-2 border-indigo-500 pb-1" href="#">Main_Flow</a>
            <a className="text-[#c7c4d7] hover:text-[#dae2fd] transition-colors" href="#">v1.0</a>
          </nav>
        </div>
        <div className="flex items-center space-x-2">
          <HeaderButton icon={<Play size={18} />} />
          <HeaderButton icon={<Save size={18} />} />
          <HeaderButton icon={<Share2 size={18} />} />
          <HeaderButton icon={<MoreVertical size={18} />} />
        </div>
      </header>

      {/* Canvas Area */}
      <motion.div 
        ref={canvasRef}
        drag
        dragMomentum={false}
        onDrag={handleCanvasDrag}
        className="w-full h-full relative cursor-grab active:cursor-grabbing"
        style={{ 
          x: canvasOffset.x, 
          y: canvasOffset.y,
          scale: zoom,
          transformOrigin: 'center' 
        }}
      >
        {/* Grid Background (Inside draggable canvas) */}
        <div className="absolute inset-[-200%] canvas-grid opacity-20 pointer-events-none" />

        <div className="absolute inset-0 w-full h-full pointer-events-none">
          <svg className="absolute inset-0 w-full h-full pointer-events-none z-10">
            <defs>
              <linearGradient id="line-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#4fdbc8" />
                <stop offset="100%" stopColor="#c0c1ff" />
              </linearGradient>
            </defs>
            {renderConnections()}
          </svg>

          {nodes.map(node => (
            <div key={node.id} className="pointer-events-auto" onClick={(e) => e.stopPropagation()}>
              <FlowNode 
                node={node} 
                onDrag={(info) => handleNodeDrag(node.id, info)} 
              />
            </div>
          ))}
        </div>
      </motion.div>

      {/* Zoom Controls */}
      <div className="absolute left-6 bottom-6 flex items-center space-x-2 bg-[#171f33]/80 backdrop-blur-xl border border-[#464554]/20 rounded-xl p-1 shadow-2xl z-50">
        <button onClick={() => setZoom(z => Math.min(z + 0.1, 2))} className="p-2 hover:bg-[#2d3449] rounded-lg transition-all text-[#c7c4d7] hover:text-white">
          <Plus size={16} />
        </button>
        <div className="h-4 w-[1px] bg-[#464554]/30" />
        <span className="text-[10px] font-mono px-2 text-[#c7c4d7]">{Math.round(zoom * 100)}%</span>
        <div className="h-4 w-[1px] bg-[#464554]/30" />
        <button onClick={() => setZoom(z => Math.max(z - 0.1, 0.5))} className="p-2 hover:bg-[#2d3449] rounded-lg transition-all text-[#c7c4d7] hover:text-white">
          <Minus size={16} />
        </button>
        <div className="h-4 w-[1px] bg-[#464554]/30" />
        <button className="p-2 hover:bg-[#2d3449] rounded-lg transition-all text-[#c7c4d7] hover:text-white">
          <Maximize size={16} />
        </button>
      </div>

      {/* Main Toolbar */}
      <div className="absolute left-1/2 -translate-x-1/2 bottom-10 flex items-center space-x-1 bg-[#171f33]/60 backdrop-blur-xl border border-[#464554]/30 rounded-full px-4 py-2 shadow-2xl z-50">
        <ToolbarButton icon={<Hand size={20} />} />
        <ToolbarButton icon={<MousePointer2 size={20} />} active />
        <ToolbarButton icon={<PlusSquare size={20} />} />
        <ToolbarButton icon={<Share size={20} />} />
        <ToolbarButton icon={<StickyNote size={20} />} />
      </div>
    </div>
  );
}

function HeaderButton({ icon }: { icon: React.ReactNode }) {
  return (
    <button className="p-2 hover:bg-[#131b2e] rounded-lg transition-all duration-300 text-indigo-400 active:scale-95">
      {icon}
    </button>
  );
}

function ToolbarButton({ icon, active }: { icon: React.ReactNode; active?: boolean }) {
  return (
    <button className={`p-3 rounded-full transition-all ${active ? 'text-[#c0c1ff] bg-[#c0c1ff]/10' : 'text-[#c7c4d7] hover:text-[#c0c1ff] hover:bg-[#2d3449]/40'}`}>
      {icon}
    </button>
  );
}

interface FlowNodeProps {
  key?: React.Key;
  node: NodeData;
  onDrag: (info: any) => void;
}

function FlowNode({ node, onDrag }: FlowNodeProps) {
  const isProcessing = node.type === 'processing';
  const isTrigger = node.type === 'trigger';
  const isStorage = node.type === 'storage';
  const isAnalytics = node.type === 'analytics';

  return (
    <motion.div
      drag
      dragMomentum={false}
      onDrag={(_, info) => onDrag(info)}
      initial={false}
      animate={{ x: node.position.x, y: node.position.y }}
      className={`absolute z-20 cursor-move group select-none`}
    >
      <div className={`
        ${isProcessing ? 'w-80 scale-110' : 'w-64'} 
        backdrop-blur-xl bg-[#2d3449]/60 border rounded-xl p-4 shadow-2xl transition-all
        ${isProcessing ? 'border-[#c0c1ff]/40 hover:border-[#c0c1ff]' : 'border-[#464554]/30 hover:border-[#c0c1ff]/50'}
      `}>
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            {isTrigger && <LogIn size={14} className="text-[#4fdbc8]" />}
            {isProcessing && <Zap size={14} className="text-[#c0c1ff]" fill="currentColor" />}
            {isStorage && <HardDrive size={14} className="text-[#ffb783]" />}
            {isAnalytics && <BarChart3 size={14} className="text-[#4fdbc8]" />}
            <span className={`text-[10px] font-bold uppercase tracking-widest ${isProcessing ? 'text-[#c0c1ff]' : 'text-[#c7c4d7]'}`}>
              {node.title}
            </span>
          </div>
          {node.status === 'active' ? (
            <span className="w-2 h-2 rounded-full bg-[#4fdbc8] animate-pulse" />
          ) : (
            isTrigger && <Settings size={14} className="text-[#c7c4d7]" />
          )}
        </div>

        {/* Content */}
        {node.image && (
          <div className="rounded-lg overflow-hidden mb-3 aspect-video relative border border-[#464554]/20">
            <img src={node.image} alt="" className="w-full h-full object-cover opacity-80" referrerPolicy="no-referrer" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#222a3d]/80 to-transparent" />
          </div>
        )}

        {node.metrics && (
          <div className="space-y-2">
            {node.metrics.map((m, i) => (
              <div key={i} className="flex items-center justify-between p-2 bg-[#0b1326]/40 rounded-lg border border-[#464554]/10">
                <span className="text-[10px] uppercase text-[#c7c4d7] font-bold">{m.label}</span>
                <span className={`text-xs font-mono ${m.color || 'text-[#dae2fd]'}`}>{m.value}</span>
              </div>
            ))}
          </div>
        )}

        {node.description && (
          <p className="text-xs text-[#c7c4d7] leading-relaxed">{node.description}</p>
        )}

        {/* Footer for Processing */}
        {isProcessing && (
          <div className="mt-4 pt-4 border-t border-[#464554]/20 flex justify-between items-center">
            <div className="flex -space-x-2">
              <div className="w-6 h-6 rounded-full border-2 border-[#0b1326] bg-[#2d3449] flex items-center justify-center">
                <Database size={10} />
              </div>
              <div className="w-6 h-6 rounded-full border-2 border-[#0b1326] bg-[#2d3449] flex items-center justify-center">
                <Cloud size={10} />
              </div>
            </div>
            <button className="text-[10px] uppercase tracking-tighter font-black text-[#c0c1ff] hover:underline">View Logs</button>
          </div>
        )}

        {/* Footer for Storage */}
        {isStorage && (
          <div className="mt-4 space-y-2">
            <div className="w-full h-1 bg-[#2d3449] rounded-full overflow-hidden">
              <div className="w-3/4 h-full bg-[#ffb783]"></div>
            </div>
            <div className="flex justify-between text-[9px] uppercase tracking-tighter text-[#c7c4d7]">
              <span>Cluster: A-9</span>
              <span>Region: EU-West</span>
            </div>
          </div>
        )}

        {/* Analytics Chart Mock */}
        {isAnalytics && (
          <div className="flex items-end space-x-1 h-12 mt-3 px-2">
            <div className="w-1/6 h-1/2 bg-[#4fdbc8]/20 rounded-t-sm"></div>
            <div className="w-1/6 h-3/4 bg-[#4fdbc8]/40 rounded-t-sm"></div>
            <div className="w-1/6 h-full bg-[#4fdbc8]/60 rounded-t-sm"></div>
            <div className="w-1/6 h-2/3 bg-[#4fdbc8]/40 rounded-t-sm"></div>
            <div className="w-1/6 h-5/6 bg-[#4fdbc8]/60 rounded-t-sm"></div>
            <div className="w-1/6 h-1/3 bg-[#4fdbc8]/20 rounded-t-sm"></div>
          </div>
        )}

        {/* Handles */}
        <Handle position="top" color={isProcessing ? '#2d3449' : '#4fdbc8'} />
        <Handle position="bottom" color="#4fdbc8" />
        <Handle position="left" color="#4fdbc8" />
        <Handle position="right" color="#c0c1ff" glow />
      </div>
    </motion.div>
  );
}

function Handle({ position, color, glow }: { position: HandleType; color: string; glow?: boolean }) {
  const baseClasses = "absolute w-3 h-3 rounded-full border-2 border-[#0b1326] z-30";
  const posClasses = {
    top: "-top-1.5 left-1/2 -translate-x-1/2",
    bottom: "-bottom-1.5 left-1/2 -translate-x-1/2",
    left: "-left-1.5 top-1/2 -translate-y-1/2",
    right: "-right-1.5 top-1/2 -translate-y-1/2",
  };

  return (
    <div 
      className={`${baseClasses} ${posClasses[position]}`}
      style={{ 
        backgroundColor: color,
        boxShadow: glow ? `0 0 8px ${color}` : 'none'
      }}
    />
  );
}
