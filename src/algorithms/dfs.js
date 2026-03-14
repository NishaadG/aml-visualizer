export const runDFS = (graphMap, startNode, targetNode) => {
  let history = [];
  let stack = [{ id: startNode, cost: 0 }];
  let visited = new Set([startNode]);

  while (stack.length > 0) {
    let current = stack.pop();
    history.push({ activeNode: current.id, queueState: stack.map(s => `Node ${s.id}`), sorts: 0 });

    if (current.id === targetNode) return { history, cost: current.cost };

    (graphMap[current.id] || []).forEach(edge => {
      if (!visited.has(edge.target)) {
        visited.add(edge.target);
        stack.push({ id: edge.target, cost: current.cost + edge.weight });
      }
    });
  }
  return { history, cost: 'No Path' };
};