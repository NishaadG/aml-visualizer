import { useState, useEffect, useCallback, useRef } from 'react';
import ReactFlow, { Background, applyNodeChanges } from 'reactflow';
import 'reactflow/dist/style.css';
import './styles/main.css'; 

import { generateGraph, buildAdjacencyList } from './utils/graphGenerator';
import { runDijkstra } from './algorithms/dijkstra';
import { runDuan } from './algorithms/duan';
import { runBFS } from './algorithms/bfs';
import { runDFS } from './algorithms/dfs';
import { runAStar } from './algorithms/astar';
import { runBellmanFord } from './algorithms/bellmanFord';

const nodeTypes = {};
const edgeTypes = {};

export default function App() {
  const [nodeInput, setNodeInput] = useState(15);
  const [edgeInput, setEdgeInput] = useState(20);
  const [speed, setSpeed] = useState(300); 
  const [baseGraph, setBaseGraph] = useState({ nodes: [], edges: [], map: {} });

  const [algo1, setAlgo1] = useState('Dijkstra');
  const [algo2, setAlgo2] = useState('Duan');
  
  const [frame1, setFrame1] = useState(null);
  const [frame2, setFrame2] = useState(null);
  
  const [visited1, setVisited1] = useState([]);
  const [visited2, setVisited2] = useState([]);

  const [cost1, setCost1] = useState('---');
  const [cost2, setCost2] = useState('---');

  const [isRunning, setIsRunning] = useState(false);
  const timerRef = useRef(null); 

  // NEW: UI Toggle States
  const [showPanel1, setShowPanel1] = useState(true);
  const [showPanel2, setShowPanel2] = useState(true);
  const [showDisclaimer, setShowDisclaimer] = useState(true);

  useEffect(() => { handleGenerateNewGraph(); }, []);

  const handleGenerateNewGraph = () => {
    if (isRunning) return;
    const { initialNodes, initialEdges } = generateGraph(Number(nodeInput), Number(edgeInput));
    const adjacencyList = buildAdjacencyList(initialNodes, initialEdges);
    setBaseGraph({ nodes: initialNodes, edges: initialEdges, map: adjacencyList });
    resetRace();
  };

  const onNodesChange = useCallback((changes) => {
    setBaseGraph((prev) => ({
      ...prev,
      nodes: applyNodeChanges(changes, prev.nodes),
    }));
  }, []);

  const resetRace = () => {
    clearInterval(timerRef.current);
    setIsRunning(false);
    setFrame1(null); setFrame2(null);
    setVisited1([]); setVisited2([]);
    setCost1('---'); setCost2('---');
  };

  const getAlgoFunction = (name) => {
    if (name === 'Dijkstra') return runDijkstra;
    if (name === 'Duan') return runDuan;
    if (name === 'AStar') return runAStar;
    if (name === 'DFS') return runDFS;
    if (name === 'Bellman-Ford') return runBellmanFord;
    return runBFS;
  };

  const startRace = () => {
    if (isRunning || baseGraph.nodes.length === 0) return;
    resetRace();
    setIsRunning(true);
    setCost1('Calculating...');
    setCost2('Calculating...');
    
    // Auto-expand panels when a run starts so users can see the data
    setShowPanel1(true);
    setShowPanel2(true);

    const startNode = '1';
    const targetNode = `${baseGraph.nodes.length}`; 
    
    const engine1 = getAlgoFunction(algo1);
    const engine2 = getAlgoFunction(algo2);
    
    const res1 = engine1(baseGraph.map, startNode, targetNode, baseGraph.nodes);
    const res2 = engine2(baseGraph.map, startNode, targetNode, baseGraph.nodes);

    const history1 = Array.isArray(res1) ? res1 : res1.history;
    const history2 = Array.isArray(res2) ? res2 : res2.history;
    
    const finalCost1 = res1.cost !== undefined ? res1.cost : 'N/A';
    const finalCost2 = res2.cost !== undefined ? res2.cost : 'N/A';

    let currentStep = 0;
    const maxSteps = Math.max(history1.length, history2.length);

    if (history1.length === 0) setCost1(finalCost1);
    if (history2.length === 0) setCost2(finalCost2);

    timerRef.current = setInterval(() => {
      if (currentStep < history1.length) {
        const snap = history1[currentStep];
        setFrame1(snap);
        if (snap && snap.activeNode) setVisited1(prev => [...new Set([...prev, snap.activeNode])]);
        if (currentStep === history1.length - 1) setCost1(finalCost1);
      }
      
      if (currentStep < history2.length) {
        const snap = history2[currentStep];
        setFrame2(snap);
        if (snap && snap.activeNode) setVisited2(prev => [...new Set([...prev, snap.activeNode])]);
        if (currentStep === history2.length - 1) setCost2(finalCost2);
      }

      currentStep++;
      if (currentStep >= maxSteps) {
        clearInterval(timerRef.current);
        setIsRunning(false);
      }
    }, speed); 
  };

  const getColoredNodes = (visitedArray, currentFrame) => {
    return baseGraph.nodes.map(n => {
      let isTarget = n.id === `${baseGraph.nodes.length}`;
      let bgColor = n.style.backgroundColor;
      let borderColor = n.style.borderColor;
      let boxShadow = n.style.boxShadow;

      if (visitedArray.includes(n.id)) {
        bgColor = isTarget ? '#10b981' : '#f59e0b'; 
        borderColor = isTarget ? '#047857' : '#b45309';
      }
      if (currentFrame && currentFrame.activeNode === n.id) {
        bgColor = '#fde047'; 
        boxShadow = '0 0 20px rgba(253, 224, 71, 0.8)';
      }

      return { ...n, style: { ...n.style, backgroundColor: bgColor, borderColor, boxShadow } };
    });
  };

  const isDone1 = cost1 !== '---' && cost1 !== 'Calculating...';
  const isDone2 = cost2 !== '---' && cost2 !== 'Calculating...';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', width: '100vw', backgroundColor: '#0a0a0a', position: 'relative' }}>
      
      <div className="control-bar" style={{ display: 'flex', flexWrap: 'wrap', gap: '15px', zIndex: 20 }}>
        <div className="input-group">
          <label>Nodes:</label>
          <input type="number" className="custom-input" style={{ width: '60px' }} value={nodeInput} onChange={e => setNodeInput(e.target.value)} min="2" max="500" disabled={isRunning} />
          <label>Edges:</label>
          <input type="number" className="custom-input" style={{ width: '70px' }} value={edgeInput} onChange={e => setEdgeInput(e.target.value)} min="1" max="2000" disabled={isRunning} />
          <button className="btn btn-generate" onClick={handleGenerateNewGraph} disabled={isRunning}>Generate Network</button>
        </div>

        <div className="input-group" style={{ backgroundColor: '#262626', padding: '5px 15px', borderRadius: '6px' }}>
          <label style={{ fontSize: '0.9rem', color: '#a3a3a3' }}>Playback Speed:</label>
          <input type="range" min="10" max="800" step="20" value={speed} onChange={e => setSpeed(Number(e.target.value))} disabled={isRunning} style={{ direction: 'rtl' }} />
        </div>

        <div className="input-group">
          <button className="btn btn-run" onClick={startRace} disabled={isRunning || baseGraph.nodes.length === 0}>
            {isRunning ? 'Executing...' : 'Run Analysis'}
          </button>
          <button className="btn btn-reset" onClick={resetRace} disabled={isRunning}>Reset</button>
        </div>
      </div>

      <div style={{ display: 'flex', flex: 1, position: 'relative', overflow: 'hidden' }}>
        
        {/* GRAPH 1 (LEFT) */}
        <div style={{ flex: 1, borderRight: '2px solid #262626', position: 'relative' }}>
          <ReactFlow nodeTypes={nodeTypes} edgeTypes={edgeTypes} nodes={getColoredNodes(visited1, frame1)} edges={baseGraph.edges} onNodesChange={onNodesChange} fitView minZoom={0.1}>
            <Background color="#171717" gap={20} />
          </ReactFlow>

          <div style={floatingPanelStyle}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: showPanel1 ? '10px' : '0' }}>
              <select className="custom-select" value={algo1} onChange={e => setAlgo1(e.target.value)} disabled={isRunning} style={{ flex: 1, marginRight: '10px' }}>
                <option value="BFS">BFS</option>
                <option value="DFS">DFS</option>
                <option value="Dijkstra">Dijkstra</option>
                <option value="AStar">A* Search</option>
                <option value="Bellman-Ford">Bellman-Ford</option>
                <option value="Duan">Duan</option>
              </select>
              {isDone1 && !showPanel1 && <span style={doneBadgeStyle}>FINISHED</span>}
              <button onClick={() => setShowPanel1(!showPanel1)} style={toggleButtonStyle}>
                {showPanel1 ? '−' : '+'}
              </button>
            </div>
            
            {showPanel1 && (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <div className="stat-row" style={{ margin: 0 }}><span>Path Cost:</span> <span style={{color: isDone1 ? '#10b981' : '#a3a3a3', fontWeight: 'bold', marginLeft: '8px'}}>{cost1}</span></div>
                  {isDone1 && <span style={doneBadgeStyle}>FINISHED</span>}
                </div>
                <div className="stat-row"><span>Nodes Explored:</span> <span className="stat-value">{visited1.length}</span></div>
                <div className="stat-row"><span>Queue Sorts:</span> <span className={frame1 && frame1.sorts > 0 ? "stat-danger" : "stat-success"}>{frame1 ? frame1.sorts : 0}</span></div>
                <div className="data-structure-box" style={scrollBoxStyle}>
                  <div style={{ color: '#60a5fa', marginBottom: '5px', position: 'sticky', top: 0, backgroundColor: 'rgba(23,23,23,0.95)' }}>Memory State:</div>
                  {frame1 && frame1.queueState && frame1.queueState.length > 0 ? frame1.queueState.map((item, idx) => <div key={idx}>{item}</div>) : <div>[Idle]</div>}
                </div>
              </>
            )}
          </div>
        </div>

        {/* GRAPH 2 (RIGHT) */}
        <div style={{ flex: 1, position: 'relative' }}>
          <ReactFlow nodeTypes={nodeTypes} edgeTypes={edgeTypes} nodes={getColoredNodes(visited2, frame2)} edges={baseGraph.edges} onNodesChange={onNodesChange} fitView minZoom={0.1}>
            <Background color="#171717" gap={20} />
          </ReactFlow>

          <div style={{...floatingPanelStyle, left: 'auto', right: '15px'}}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: showPanel2 ? '10px' : '0' }}>
              <select className="custom-select" value={algo2} onChange={e => setAlgo2(e.target.value)} disabled={isRunning} style={{ flex: 1, marginRight: '10px' }}>
                <option value="BFS">BFS</option>
                <option value="DFS">DFS</option>
                <option value="Dijkstra">Dijkstra</option>
                <option value="AStar">A* Search</option>
                <option value="Bellman-Ford">Bellman-Ford</option>
                <option value="Duan">Duan</option>
              </select>
              {isDone2 && !showPanel2 && <span style={doneBadgeStyle}>FINISHED</span>}
              <button onClick={() => setShowPanel2(!showPanel2)} style={toggleButtonStyle}>
                {showPanel2 ? '−' : '+'}
              </button>
            </div>
            
            {showPanel2 && (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <div className="stat-row" style={{ margin: 0 }}><span>Path Cost:</span> <span style={{color: isDone2 ? '#10b981' : '#a3a3a3', fontWeight: 'bold', marginLeft: '8px'}}>{cost2}</span></div>
                  {isDone2 && <span style={doneBadgeStyle}>FINISHED</span>}
                </div>
                <div className="stat-row"><span>Nodes Explored:</span> <span className="stat-value">{visited2.length}</span></div>
                <div className="stat-row"><span>Queue Sorts:</span> <span className={frame2 && frame2.sorts > 0 ? "stat-danger" : "stat-success"}>{frame2 ? frame2.sorts : 0}</span></div>
                <div className="data-structure-box" style={scrollBoxStyle}>
                  <div style={{ color: '#60a5fa', marginBottom: '5px', position: 'sticky', top: 0, backgroundColor: 'rgba(23,23,23,0.95)' }}>Memory State:</div>
                  {frame2 && frame2.queueState && frame2.queueState.length > 0 ? frame2.queueState.map((item, idx) => <div key={idx}>{item}</div>) : <div>[Idle]</div>}
                </div>
              </>
            )}
          </div>
        </div>

      </div>

      {/* COLLAPSIBLE RESEARCH DISCLAIMER */}
      {showDisclaimer ? (
        <div style={disclaimerStyle}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '15px' }}>
            <div>
              <strong style={{ color: '#fff' }}>RESEARCH NOTE:</strong> This visualizer processes small-scale synthetic subgraphs for UI demonstration. In our formal analysis, the algorithms are benchmarked against massive datasets (millions of nodes/edges) using compiled languages (C++/Rust) to demonstrate the true mathematical CPU acceleration and sorting-bypass mechanics of the Duan et al. framework.
            </div>
            <button onClick={() => setShowDisclaimer(false)} style={closeButtonStyle}>×</button>
          </div>
        </div>
      ) : (
        <button onClick={() => setShowDisclaimer(true)} style={minimizedDisclaimerStyle}>
          View Research Note
        </button>
      )}

    </div>
  );
}

// UI STYLES
const floatingPanelStyle = {
  position: 'absolute', top: '15px', left: '15px', width: '270px',
  backgroundColor: 'rgba(23, 23, 23, 0.85)', backdropFilter: 'blur(8px)',
  border: '1px solid #333', borderRadius: '8px', padding: '15px',
  zIndex: 10, color: '#e5e5e5', display: 'flex', flexDirection: 'column',
  maxHeight: 'calc(100% - 100px)', boxShadow: '0 4px 20px rgba(0,0,0,0.5)',
  transition: 'all 0.3s ease'
};

const toggleButtonStyle = {
  backgroundColor: '#333', color: '#fff', border: '1px solid #444',
  borderRadius: '4px', width: '28px', height: '28px', display: 'flex',
  justifyContent: 'center', alignItems: 'center', cursor: 'pointer',
  fontSize: '16px', fontWeight: 'bold'
};

const scrollBoxStyle = {
  flex: 1, overflowY: 'auto', minHeight: '60px', maxHeight: '150px', 
  marginTop: '10px', paddingTop: '5px', borderTop: '1px solid #404040',
  fontSize: '0.8rem', fontFamily: 'monospace'
};

const doneBadgeStyle = {
  backgroundColor: 'rgba(16, 185, 129, 0.1)', color: '#10b981',
  border: '1px solid #10b981', padding: '3px 6px', borderRadius: '4px',
  fontSize: '0.65rem', fontWeight: 'bold', letterSpacing: '0.5px'
};

const disclaimerStyle = {
  position: 'absolute', bottom: '15px', left: '50%', transform: 'translateX(-50%)',
  backgroundColor: 'rgba(15, 15, 15, 0.95)', border: '1px solid #333',
  color: '#a3a3a3', padding: '12px 20px', borderRadius: '8px',
  fontSize: '0.8rem', maxWidth: '75%', zIndex: 100,
  boxShadow: '0 4px 15px rgba(0,0,0,0.6)', backdropFilter: 'blur(5px)',
  lineHeight: '1.5'
};

const closeButtonStyle = {
  background: 'none', border: 'none', color: '#888', fontSize: '18px',
  cursor: 'pointer', padding: '0 5px', lineHeight: '1'
};

const minimizedDisclaimerStyle = {
  position: 'absolute', bottom: '0', left: '50%', transform: 'translateX(-50%)',
  backgroundColor: '#171717', color: '#888', border: '1px solid #333',
  borderBottom: 'none', padding: '4px 16px', borderRadius: '8px 8px 0 0',
  fontSize: '0.75rem', cursor: 'pointer', zIndex: 100
};