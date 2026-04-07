'use client';

import React, { useState, useRef, useCallback } from 'react';
import {
  ReactFlow,
  ReactFlowProvider,
  addEdge,
  useNodesState,
  useEdgesState,
  Controls,
  Background,
  Handle,
  Position,
  useReactFlow,
  NodeProps,
  Connection,
  Edge
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import Link from 'next/link';

// --- CUSTOM NODES ---

const TriggerNode = ({ data }: NodeProps) => (
  <div className="bg-slate-800 border-2 border-blue-500 rounded-xl p-5 shadow-2xl text-white w-72">
    <div className="flex items-center space-x-3 mb-3 border-b border-slate-700 pb-2">
      <div className="bg-blue-500/20 p-2 rounded-lg text-blue-400">⚡</div>
      <div className="font-bold text-base tracking-wide text-blue-400">Trigger</div>
    </div>
    <div className="text-sm font-medium text-slate-300">Payment Initiated Webhook</div>
    
    {/* Explicit Output */}
    <Handle type="source" position={Position.Bottom} className="w-4 h-4 bg-blue-500 border-2 border-slate-900" />
  </div>
);

const ConditionNode = ({ data, id }: NodeProps) => {
  const { updateNodeData } = useReactFlow();

  return (
    <div className="bg-slate-800 border-2 border-orange-500 rounded-xl p-5 shadow-2xl text-white w-72">
      {/* Explicit Input */}
      <Handle type="target" position={Position.Top} className="w-4 h-4 bg-orange-500 border-2 border-slate-900" />
      
      <div className="flex items-center space-x-3 mb-3 border-b border-slate-700 pb-2">
        <div className="bg-orange-500/20 p-2 rounded-lg text-orange-400">❓</div>
        <div className="font-bold text-base tracking-wide text-orange-400">Condition</div>
      </div>
      
      <div className="space-y-3">
        <div>
          <label className="block text-xs font-bold text-slate-400 mb-1">Metric</label>
          <select 
            className="w-full bg-slate-900 border border-slate-600 rounded-md p-2 text-sm focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none truncate"
            defaultValue={data.metric as string || "ai_risk_score"}
            onChange={(e) => updateNodeData(id, { metric: e.target.value })}
          >
            <option value="ai_risk_score">AI Risk Score</option>
            <option value="amount">Amount</option>
            <option value="customer_location">Customer Location</option>
            <option value="user_account_age">Account Age</option>
            <option value="product_category">Product Category</option>
            <option value="is_first_time">First Time Customer</option>
          </select>
        </div>
        <div className="flex space-x-3">
          <div className="w-1/3">
            <label className="block text-xs font-bold text-slate-400 mb-1">Op</label>
            <select 
              className="w-full bg-slate-900 border border-slate-600 rounded-md p-2 text-sm focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none"
              defaultValue={data.operator as string || ">"}
              onChange={(e) => updateNodeData(id, { operator: e.target.value })}
            >
              <option value=">">&gt;</option>
              <option value="<">&lt;</option>
              <option value="==">==</option>
            </select>
          </div>
          <div className="w-2/3">
            <label className="block text-xs font-bold text-slate-400 mb-1">Value</label>
            <input 
              type="text" 
              className="w-full bg-slate-900 border border-slate-600 rounded-md p-2 text-sm focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none text-white" 
              defaultValue={data.value as string || "70"}
              onChange={(e) => updateNodeData(id, { value: e.target.value })}
            />
          </div>
        </div>
      </div>
      
      {/* Dynamic multiple bottom handles */}
      <div className="relative mt-8">
        <Handle 
          type="source" 
          position={Position.Bottom} 
          id="true" 
          className="w-4 h-4 bg-green-500 border-2 border-slate-900 absolute left-[25%]" 
        />
        <div className="absolute text-[10px] font-extrabold text-green-500 pt-3 left-[21%]">TRUE</div>
        
        <Handle 
          type="source" 
          position={Position.Bottom} 
          id="false" 
          className="w-4 h-4 bg-red-500 border-2 border-slate-900 absolute right-[25%]" 
        />
        <div className="absolute text-[10px] font-extrabold text-red-500 pt-3 right-[20%]">FALSE</div>
      </div>
    </div>
  );
};

const ActionNode = ({ data, id }: NodeProps) => {
  const { updateNodeData } = useReactFlow();

  return (
    <div className="bg-slate-800 border-2 border-green-500 rounded-xl p-5 shadow-2xl text-white w-72">
      {/* Explicit Input */}
      <Handle type="target" position={Position.Top} className="w-4 h-4 bg-green-500 border-2 border-slate-900" />
      
      <div className="flex items-center space-x-3 mb-3 border-b border-slate-700 pb-2">
        <div className="bg-green-500/20 p-2 rounded-lg text-green-400">▶</div>
        <div className="font-bold text-base tracking-wide text-green-400">Action</div>
      </div>
      <div>
        <label className="block text-xs font-bold text-slate-400 mb-1">Execution</label>
        <select 
          className="w-full bg-slate-900 border border-slate-600 rounded-md p-2 text-sm focus:border-green-500 focus:ring-1 focus:ring-green-500 outline-none" 
          defaultValue={data.action as string || "block_cod"}
          onChange={(e) => updateNodeData(id, { action: e.target.value })}
        >
          <option value="block_cod">Block COD</option>
          <option value="route_to_stripe">Route to Stripe</option>
          <option value="route_to_razorpay">Route to Razorpay</option>
        </select>
      </div>
    </div>
  );
};

const nodeTypes = {
  trigger: TriggerNode,
  condition: ConditionNode,
  action: ActionNode,
};

// --- SIDEBAR ---

const Sidebar = () => {
  const onDragStart = (event: React.DragEvent, nodeType: string) => {
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.effectAllowed = 'move';
  };

  return (
    <aside className="w-80 bg-slate-900 border-r border-slate-800 flex flex-col h-full text-white overflow-y-auto">
      <div className="p-6 border-b border-slate-800">
        <h2 className="text-2xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-emerald-400 mb-1">Node Library</h2>
        <p className="text-sm text-slate-400 font-medium">Drag and drop nodes to build your orchestration DAG.</p>
      </div>

      <div className="p-6 flex flex-col gap-5">
        
        <div 
          className="bg-slate-800 border border-slate-700 hover:border-blue-500 p-4 rounded-xl cursor-grab transition-all hover:shadow-[0_0_15px_rgba(59,130,246,0.2)]"
          onDragStart={(e) => onDragStart(e, 'trigger')} 
          draggable
        >
          <div className="flex items-center space-x-3 mb-2">
            <span className="text-blue-400">⚡</span>
            <div className="text-blue-400 font-bold text-sm tracking-wide">Trigger Node</div>
          </div>
          <div className="text-xs text-slate-400 leading-relaxed font-medium">Initiates the workflow via a Payment Webhook.</div>
        </div>

        <div 
          className="bg-slate-800 border border-slate-700 hover:border-orange-500 p-4 rounded-xl cursor-grab transition-all hover:shadow-[0_0_15px_rgba(249,115,22,0.2)]"
          onDragStart={(e) => onDragStart(e, 'condition')} 
          draggable
        >
          <div className="flex items-center space-x-3 mb-2">
            <span className="text-orange-400">❓</span>
            <div className="text-orange-400 font-bold text-sm tracking-wide">Condition Node</div>
          </div>
          <div className="text-xs text-slate-400 leading-relaxed font-medium">Branch logic directly based on complex analytics.</div>
        </div>

        <div 
          className="bg-slate-800 border border-slate-700 hover:border-green-500 p-4 rounded-xl cursor-grab transition-all hover:shadow-[0_0_15px_rgba(34,197,94,0.2)]"
          onDragStart={(e) => onDragStart(e, 'action')} 
          draggable
        >
          <div className="flex items-center space-x-3 mb-2">
            <span className="text-green-400">▶</span>
            <div className="text-green-400 font-bold text-sm tracking-wide">Action Node</div>
          </div>
          <div className="text-xs text-slate-400 leading-relaxed font-medium">Execute terminal route commands dynamically.</div>
        </div>
      </div>
      
      <div className="mt-auto p-6 text-xs text-slate-500 font-medium tracking-wide">
        Zencor Control Plane v1.0
      </div>
    </aside>
  );
};

// --- MAIN CANVAS ---

let id = 0;
const getId = () => `dndnode_${id++}`;

const DnDFlow = () => {
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const { screenToFlowPosition, getNodes, getEdges } = useReactFlow();
  const [isSaving, setIsSaving] = useState(false);

  const onConnect = useCallback(
    (params: Connection | Edge) => {
      // Default to coloring based on the source handle to give visual feedback
      let strokeColor = '#64748b'; // default slate
      if (params.sourceHandle === 'true') strokeColor = '#22c55e'; // green-500
      if (params.sourceHandle === 'false') strokeColor = '#ef4444'; // red-500
      
      setEdges((eds) => addEdge({ ...params, animated: true, style: { stroke: strokeColor, strokeWidth: 2 } }, eds));
    },
    [setEdges],
  );

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();

      const type = event.dataTransfer.getData('application/reactflow');
      if (typeof type === 'undefined' || !type) {
        return;
      }

      const position = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      const newNode = {
        id: getId(),
        type,
        position,
        data: { 
          metric: 'ai_risk_score', 
          operator: '>', 
          value: '70', 
          action: 'block_cod' 
        },
      };

      setNodes((nds) => nds.concat(newNode));
    },
    [screenToFlowPosition, setNodes],
  );

  const validateFlow = () => {
    const currentNodes = getNodes();
    const currentEdges = getEdges();
    
    const triggerNodes = currentNodes.filter(n => n.type === 'trigger' || n.type === 'TriggerNode');
    if (triggerNodes.length === 0) {
      alert("Validation Failed: You must add a Trigger Node to initiate the orchestration.");
      return false;
    }
    
    // BFS Evaluation Check
    const edgesFrom: Record<string, string[]> = {};
    currentEdges.forEach(e => {
      if (!edgesFrom[e.source]) edgesFrom[e.source] = [];
      edgesFrom[e.source].push(e.target);
    });

    let queue = triggerNodes.map(n => n.id);
    let foundAction = false;
    const visited = new Set<string>();

    while (queue.length > 0) {
      const currentId = queue.shift()!;
      if (visited.has(currentId)) continue;
      visited.add(currentId);

      const node = currentNodes.find(n => n.id === currentId);
      if (node?.type === 'action' || node?.type === 'ActionNode') {
        foundAction = true;
        break;
      }

      const targets = edgesFrom[currentId] || [];
      queue.push(...targets);
    }

    if (!foundAction) {
      alert("Validation Failed: The workflow Trigger structure is improperly disconnected. A path must reach an Action Node.");
      return false;
    }
    
    return true;
  };

  const saveWorkflow = async () => {
    if (!validateFlow()) return;

    setIsSaving(true);
    const flowData = {
      nodes: getNodes(),
      edges: getEdges()
    };
    
    try {
      const response = await fetch('http://localhost:8080/api/workflows', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(flowData),
      });

      if (response.ok) {
        alert("Workflow validated and successfully deployed to the Main Engine!");
      } else {
        alert("Server Error resolving workflow data.");
      }
    } catch (e) {
      console.error(e);
      alert("Network exception communicating with the Go Backend.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex h-screen w-screen bg-slate-950 font-sans overflow-hidden">
      <Sidebar />
      <div className="flex-grow flex flex-col relative" ref={reactFlowWrapper}>
        
        {/* Top Bar Overlay */}
        <div className="absolute top-0 left-0 right-0 p-6 z-10 flex justify-between items-center pointer-events-none">
          <div className="pointer-events-auto flex items-center space-x-4">
            <Link href="/" className="bg-slate-800/80 backdrop-blur border border-slate-700 hover:bg-slate-700 text-white rounded-lg px-4 py-2 text-sm font-bold shadow-lg transition">
              &larr; Exit Canvas
            </Link>
          </div>
          <div className="pointer-events-auto flex items-center space-x-3">
            <button 
              onClick={() => {
                if (validateFlow()) {
                  alert("Graph logic checks out. Ready to safely deploy.");
                }
              }} 
              disabled={isSaving}
              className="bg-slate-800 hover:bg-slate-700 text-white font-bold py-2.5 px-6 rounded-lg border border-slate-600 shadow transition-all flex items-center"
            >
              Validate Flow
            </button>
            <button 
              onClick={saveWorkflow} 
              disabled={isSaving}
              className="bg-blue-600 hover:bg-blue-500 text-white font-bold py-2.5 px-6 rounded-lg shadow-[0_0_20px_rgba(37,99,235,0.4)] transition-all flex items-center disabled:opacity-50"
            >
              {isSaving ? 'Deploying...' : 'Deploy Workflow DAG'}
            </button>
          </div>
        </div>

        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onDrop={onDrop}
          onDragOver={onDragOver}
          nodeTypes={nodeTypes}
          className="bg-slate-950"
          defaultViewport={{ x: 0, y: 0, zoom: 1 }}
        >
          <Background color="#1e293b" gap={20} size={2} />
          <Controls className="bg-slate-800 border-slate-700 fill-white text-white shadow-xl rounded-lg overflow-hidden" showInteractive={false} />
        </ReactFlow>

      </div>
    </div>
  );
};

export default function CanvasPage() {
  return (
    <ReactFlowProvider>
      <DnDFlow />
    </ReactFlowProvider>
  );
}
