export const runDijkstra = (graphMap, startNode, targetNode) => {
  let history = [];
  let pq = [{ id: startNode, cost: 0 }];
  let dist = { [startNode]: 0 };
  let visited = new Set();
  let sortCount = 0;

  while (pq.length > 0) {
    // THE BOTTLENECK: Sorting the entire queue every single time
    pq.sort((a, b) => a.cost - b.cost);
    sortCount++;
    
    let current = pq.shift();
    
    // Skip if we've already found a shorter path to this node
    if (visited.has(current.id)) continue;
    visited.add(current.id);

    // SNAPSHOT: Take a picture of the Queue for the UI
    history.push({
      activeNode: current.id,
      queueState: pq.map(item => `[Node ${item.id}: ${item.cost}m]`),
      sorts: sortCount
    });

    if (current.id === targetNode) break;

    (graphMap[current.id] || []).forEach(edge => {
      let newCost = dist[current.id] + edge.weight;
      if (dist[edge.target] === undefined || newCost < dist[edge.target]) {
        dist[edge.target] = newCost;
        pq.push({ id: edge.target, cost: newCost });
      }
    });
  }
  return { history, cost: dist[targetNode] };
};