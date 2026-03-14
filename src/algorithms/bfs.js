export const runBFS = (graphMap, startNode, targetNode) => {
  let history = [];
  let queue = [{ id: startNode, cost: 0 }];
  let visited = new Set([startNode]);

  while (queue.length > 0) {
    let current = queue.shift();
    history.push({ activeNode: current.id, queueState: queue.map(q => `Node ${q.id}`), sorts: 0 });

    if (current.id === targetNode) return { history, cost: current.cost };

    (graphMap[current.id] || []).forEach(edge => {
      if (!visited.has(edge.target)) {
        visited.add(edge.target);
        queue.push({ id: edge.target, cost: current.cost + edge.weight });
      }
    });
  }
  return { history, cost: 'No Path' };
};