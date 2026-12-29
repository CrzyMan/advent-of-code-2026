/*

 888888ba                      dP       .88888.                    
 88    `8b                     88      d8'   `8b                   
a88aaaa8P' .d8888b. 88d888b. d8888P    88     88 88d888b. .d8888b. 
 88        88'  `88 88'  `88   88      88     88 88'  `88 88ooood8 
 88        88.  .88 88         88      Y8.   .8P 88    88 88.  ... 
 dP        `88888P8 dP         dP       `8888P'  dP    dP `88888P' 

# Part one

Given a list of node ids and the nodes they are connected to.

The graph is a square where each node is connected orthoginally (not diagonally) to its nearest neighbors.

Find the id of the node at the middle of the square.

## First thoughts

Okay, "edge" is for the square, "connection" is for the graph. Capiche?

Assembling the graph is pretty straight forward. Create node, create connections to the other nodes.

The 4 nodes at the corners of the square all have only 2 connections. Good frame of reference.

The (non-corner) edge nodes of the square all have only 3 connections. Good for traversing around the square.

My best bet is probably to use some geometry to move around the square. Perhaps breaking it down into smaller regions?

Given that there are `n` nodes, the graph will be a square with side length `k = sqrt(n)`, and the middle node will be . e.g. 9 nodes makes a square with 3 nodes per axis.

The middle node will be a minimum of:
- `k-1` steps from EVERY corner of the square
- `m = floor(k/2)` steps from each edge of the square

For 49 nodes, a 7x7 graph, middle node is 3 steps from each wall, and 6 steps from the corners

### Exploration Phases

#### 1. Find a corner

#### 2. Walk the line

Walk along along the edge of the square till the `(m+1)`th node.

Mark the `(m-1)`th, `m`th, and `(m+1)`th nodes as having distance to the reference edge of `0`

#### 3. Middle in

From the `m`th edge node (edge's middle node), traverse unvisited nodes.

For each node you visit:
- Keep track of how many steps away from the edge's middle node you are
- Check neighbors to calculate the lowest possible distance from the reference edge

If, for that node, the distance from the edge's middle node is larger than the distance from the edge itself, discard it.
Otherwise, add all this node's children to the breadth-first search queue

Once you're `m` steps from the edge's middle node, you are at the square's center node!

```
1---2---2---2---2   *   *
        :   |   :   
*   ?...3---3---3...?   *
        :   |   :
*   ?...3---3---3...?   *
        :   |   :
*   *   ?...3...?   *   *
            :
*   *   *   ?   *   *   *

*   *   *   *   *   *   *

*   *   *   *   *   *   *


"#": Phase #
"---": traversal
"...": peek into the node (not a traversal)
```

Okay, my logic was sound. Had a couple of bugs that were along the lines of "used parent node when I should have used child node". Easy enough to find, though. Just took a while to hunt them down. Lots of console logging to track internal state stuff.

The problem was that the part one example was so small that it didn't expose the errors. So I had to write a bigger one to test against.

## Submissions

### 1552

That was it :)

*/

import { readFile } from 'node:fs/promises';

type GraphNode = {
	id: number;
	connections: Set<GraphNode>;
	distance_to_corner?: number;
	distance_to_wall?: number;
	distance_to_middle_of_wall?: number;
};

export function create_node(id: number): GraphNode {
	return {
		id,
		connections: new Set<GraphNode>()
	}
}

export type MyGraph = ReturnType<typeof create_graph>;
export function create_graph() {
	const node_map = new Map<number, GraphNode>();

	const graph = {
		get size(){
			return node_map.size;
		},
		
		/** Establish all nodes and a bidirectional connection between the source and the connected nodes*/
		connect_node_to(
			source_node_id: number,
			connected_node_id_list: Array<number>
		) {
			const source_node = graph.create_or_get_node(source_node_id);
			for (let connected_node_id of connected_node_id_list){
				const connected_node = graph.create_or_get_node(connected_node_id);
				source_node.connections.add(connected_node);
				connected_node.connections.add(source_node);
			}
		},

		get(node_id: number): GraphNode {
			return node_map.get(node_id) as GraphNode;
		},

		create_or_get_node(node_id: number): GraphNode {
			if (!node_map.has(node_id)){
				node_map.set(node_id, create_node(node_id));
			}
			return node_map.get(node_id) as GraphNode;
		},

		nodes(){
			return node_map.values();
		}
	};
	return graph;
}

/**
 * @param {string} str line separated list of `{node}-{comma separated list of connected nodes}`
 * @example
 * graph_from_connections(`
 * 7-8
 * 6-9,8
 * 1-4,6
 * 5-7,6,2
 * 9-2,4
 * 3-1
 * 8-3
 * `);
 */
export function graph_from_connections(str: string) {
	let g = create_graph();

	str
		.split('\n')
		.filter(line => line.trim())
		.map(line => line.trim())
		.map(line => line.split(`-`))
		.map(([source_id, connections_string]) => {
			return [
				Number(source_id) as number, 
				(
					connections_string
						?.split(',')
						.map(id => Number(id))
					?? []
				)
			] as [number, Array<number>];
		})
		.forEach(([source_id, connected_id_list]) => g.connect_node_to(source_id, connected_id_list))
	
	return g;
}

export function find_center_node(g: MyGraph): GraphNode {
	const SIDE_LENGTH = Math.sqrt(g.size);
	const CENTER_FROM_WALL = Math.floor(SIDE_LENGTH/2);

	// Phase 1 : Find a corner
	let corner_node: GraphNode | undefined = undefined;
	for (let n of g.nodes()){
		if (n.connections.size === 2){
			corner_node = n;
			break;
		}
	}
	if (!corner_node) throw "There isn't a corner node????"

	// Phase 2 : Move down a wall to the middle of it
	const WALL_NODE_CONNECTION_LIMIT = 3;
	let wall_middle_node: GraphNode | undefined = undefined;
	corner_node.distance_to_corner = 0;
	corner_node.distance_to_wall = 0;
	let wall_traversal_queue = [corner_node];
	let next_wall_node;
	let iteration_count = 0;
	while ( next_wall_node = wall_traversal_queue.shift() ){
		iteration_count++;
		if (iteration_count > 1_000_000) throw "INFINITE LOOP AHHHH!!!";
		if (next_wall_node.distance_to_corner === CENTER_FROM_WALL){
			wall_middle_node = next_wall_node;
			// we still need to process the next node on the wall, though
		}
		if (next_wall_node.distance_to_corner === CENTER_FROM_WALL + 1){
			break;
		}
		for (let connected_node of next_wall_node.connections){
			if (connected_node.connections.size > WALL_NODE_CONNECTION_LIMIT) continue;
			
			// if already visited, skip
			if (connected_node.distance_to_corner !== undefined){
				continue;
			}

			wall_traversal_queue.push(connected_node);
			
			connected_node.distance_to_corner = (next_wall_node?.distance_to_corner ?? 0) + 1;
			connected_node.distance_to_wall = 0;

			// Early bail to guarantee only one wall
			if (next_wall_node === corner_node) break;
		}
	}
	if (!wall_middle_node) throw "Couldn't find middle of wall";

	// Phase 3 - Push off from wall starting at middle of wall
	const INNER_NODE_CONNECTION_COUNT = 4;
	wall_middle_node.distance_to_middle_of_wall = 0;
	let traversal_queue = [wall_middle_node];
	let next_node;
	iteration_count = 0;
	while ( next_node = traversal_queue.shift() ){
		iteration_count++;
		if (iteration_count > 1_000_000) throw "INFINITE LOOP AHHHH!!!";
		
		if (
			next_node.distance_to_middle_of_wall === CENTER_FROM_WALL
			&& next_node.distance_to_wall === CENTER_FROM_WALL
		){
			return next_node
		}
		
		for (let connected_node of next_node.connections){
			if (connected_node.connections.size !== INNER_NODE_CONNECTION_COUNT) continue;
			
			// if already visited, skip
			if (connected_node.distance_to_middle_of_wall !== undefined){
				continue;
			}

			traversal_queue.push(connected_node);
			
			connected_node.distance_to_middle_of_wall = (next_node?.distance_to_middle_of_wall ?? 0) + 1;
			
			connected_node.distance_to_wall = 1 + connected_node
				.connections.values()
				.map(n => n.distance_to_wall)
				.filter(d => d !== undefined)
				.reduce((min, d) => Math.min(min, d), Infinity);
		}
	}
	throw "Couldn't center of square";
}

export function part_one(connection_string: string){
	const g = graph_from_connections(connection_string);
	const n = find_center_node(g);
	return n;
}


