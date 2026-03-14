// src/algorithms/bellmanFord.js

export const runBellmanFord = (graphMap, startNode, targetNode, nodes) => {
  let history = [];
  let dist = {};
  
  // Initialize all distances to Infinity
  nodes.forEach(n => dist[n.id] = Infinity);
  dist[startNode] = 0;

  // Flatten the adjacency list into a simple array of edges for Bellman-Ford
  let edges = [];
  Object.keys(graphMap).forEach(u => {
    graphMap[u].forEach(edge => edges.push({ u, v: edge.target, w: edge.weight }));
  });

  // Bellman-Ford relaxes all edges (V - 1) times
  for (let i = 0; i < nodes.length - 1; i++) {
    let changedInThisPass = false;

    for (let edge of edges) {
      if (dist[edge.u] !== Infinity && dist[edge.u] + edge.w < dist[edge.v]) {
        dist[edge.v] = dist[edge.u] + edge.w;
        changedInThisPass = true;
        
        // SNAPSHOT: Highlight the node being updated and show the pass number
        history.push({
          activeNode: edge.v,
          queueState: [`Pass ${i + 1} of ${nodes.length}`, `Updated Node ${edge.v} to ${dist[edge.v]}m`],
          sorts: 0 // Bellman-Ford doesn't sort, it just iterates blindly
        });
      }
    }
    
    // Optimization: If nothing changed in this pass, we are done early
    if (!changedInThisPass) break; 
  }
  
  return { history, cost: dist[targetNode] };
};