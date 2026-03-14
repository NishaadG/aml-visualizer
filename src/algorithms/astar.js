// src/algorithms/astar.js

export const runAStar = (graphMap, startNode, targetNode, nodes) => {
  let history = [];
  let pq = [{ id: startNode, cost: 0, f: 0 }];
  let gScore = { [startNode]: 0 };
  let visited = new Set();
  let sortCount = 0;

  // The Heuristic: Calculates physical screen distance between nodes
  const getHeuristic = (nodeId) => {
    const n1 = nodes.find(n => n.id === nodeId);
    const n2 = nodes.find(n => n.id === targetNode);
    if (!n1 || !n2) return 0;
    // Euclidean distance formula
    return Math.sqrt(Math.pow(n1.position.x - n2.position.x, 2) + Math.pow(n1.position.y - n2.position.y, 2)) / 10; 
  };

  while (pq.length > 0) {
    pq.sort((a, b) => a.f - b.f); // Sorts by overall F-Score
    sortCount++;

    let current = pq.shift();

    if (visited.has(current.id)) continue;
    visited.add(current.id);

    history.push({
      activeNode: current.id,
      queueState: pq.map(item => `[Node ${item.id}: f=${Math.round(item.f)}]`),
      sorts: sortCount
    });

    if (current.id === targetNode) break;

    (graphMap[current.id] || []).forEach(edge => {
      let tentativeG = gScore[current.id] + edge.weight;
      if (gScore[edge.target] === undefined || tentativeG < gScore[edge.target]) {
        gScore[edge.target] = tentativeG;
        let fScore = tentativeG + getHeuristic(edge.target);
        pq.push({ id: edge.target, cost: tentativeG, f: fScore });
      }
    });
  }
  return { history, cost: gScore[targetNode] };
};