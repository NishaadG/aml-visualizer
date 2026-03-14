// src/utils/graphGenerator.js

export const generateGraph = (numNodes, numEdges) => {
  const safeNodes = Math.max(2, Math.min(500, numNodes));
  const minEdges = safeNodes - 1; 
  const safeEdges = Math.max(minEdges, numEdges);

  const nodes = [];
  const edges = [];
  
  // DYNAMIC SIZING: Make nodes slightly smaller if there are hundreds of them
  const nodeSize = safeNodes > 100 ? '30px' : '45px';
  const fontSize = safeNodes > 100 ? '10px' : '12px';

  for (let i = 1; i <= safeNodes; i++) {
    const isSource = i === 1;
    const isTarget = i === safeNodes;
    
    const xPos = isSource ? 50 : isTarget ? 1150 : Math.random() * 900 + 150;
    const yPos = isSource || isTarget ? 400 : Math.random() * 700 + 50;

    nodes.push({
      id: `${i}`,
      position: { x: xPos, y: yPos },
      data: { label: isSource ? 'SRC' : isTarget ? 'END' : `${i}` },
      style: {
        width: nodeSize, height: nodeSize, borderRadius: '50%',
        display: 'flex', justifyContent: 'center', alignItems: 'center',
        fontSize: fontSize, fontWeight: 'bold', color: '#ffffff',
        // THE FIX: Brighter slate gray background instead of black
        backgroundColor: isSource ? '#059669' : isTarget ? '#e11d48' : '#334155',
        border: `2px solid ${isSource ? '#10b981' : isTarget ? '#f43f5e' : '#64748b'}`,
        boxShadow: isSource ? '0 0 15px rgba(16, 185, 129, 0.6)' : isTarget ? '0 0 15px rgba(244, 63, 94, 0.6)' : 'none'
      }
    });
  }

  let current = 1;
  while (current < safeNodes) {
    let next = Math.min(safeNodes, current + Math.floor(Math.random() * 3) + 1);
    edges.push({
      id: `e${current}-${next}`, source: `${current}`, target: `${next}`,
      label: `${Math.floor(Math.random() * 20) + 1}`, animated: true,
      style: { stroke: '#64748b', strokeWidth: 2 } // Thicker, brighter edges
    });
    current = next;
  }

  let edgeCount = edges.length;
  while (edgeCount < safeEdges) {
    const from = Math.floor(Math.random() * safeNodes) + 1;
    let to = Math.floor(Math.random() * safeNodes) + 1;
    
    if (from !== to) {
      edges.push({
        id: `e${from}-${to}-${edgeCount}`, source: `${from}`, target: `${to}`,
        label: `${Math.floor(Math.random() * 50) + 1}`, animated: true,
        style: { stroke: '#64748b', strokeWidth: 1.5 }
      });
      edgeCount++;
    }
  }

  return { initialNodes: nodes, initialEdges: edges };
};

export const buildAdjacencyList = (nodes, edges) => {
  const map = {};
  nodes.forEach(n => map[n.id] = []);
  edges.forEach(e => {
    const weight = parseInt(e.label) || 1;
    map[e.source].push({ target: e.target, weight });
  });
  return map;
};