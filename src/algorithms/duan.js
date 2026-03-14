// src/algorithms/duan.js

export const runDuan = (graphMap, startNode, targetNode) => {
  let history = [];
  // Create 5000 empty buckets to safely handle large transaction weights
  let buckets = Array.from({ length: 5000 }, () => []); 
  buckets[0].push(startNode);
  
  let dist = { [startNode]: 0 };
  let visited = new Set();
  let maxBucketUsed = 0; 

  for (let i = 0; i < buckets.length; i++) {
    if (buckets[i].length === 0) continue;
    
    let batch = buckets[i]; 
    
    for (let currId of batch) {
      if (visited.has(currId)) continue;
      visited.add(currId);

      let activeBuckets = [];
      for(let b = i; b <= maxBucketUsed; b++) {
          if(buckets[b].length > 0) {
              activeBuckets.push(`Bucket ${b}: [Nodes ${buckets[b].join(', ')}]`);
          }
      }

      history.push({
        activeNode: currId,
        queueState: activeBuckets,
        sorts: 0 // The Duan algorithm doesn't sort!
      });

      // THE FIX: Return the path cost when we hit the target!
      if (currId === targetNode) {
          return { history, cost: dist[targetNode] };
      }

      (graphMap[currId] || []).forEach(edge => {
        let newCost = dist[currId] + edge.weight;
        if (dist[edge.target] === undefined || newCost < dist[edge.target]) {
          dist[edge.target] = newCost;
          buckets[newCost].push(edge.target); 
          if (newCost > maxBucketUsed) maxBucketUsed = newCost;
        }
      });
    }
  }
  
  // Return the final cost if the loop finishes naturally
  return { history, cost: dist[targetNode] !== undefined ? dist[targetNode] : 'No Path' };
};