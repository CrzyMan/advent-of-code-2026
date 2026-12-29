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
	const metadata_map = new WeakMap<GraphNode, Record<string, unknown>>();

	const graph = {
		get size(){
			return node_map.size;
		},

		get_metadata($: GraphNode): undefined | Record<string, unknown> {
			return metadata_map.get($);
		},
		set_metadata($: GraphNode, full_metadata: Record<string, unknown>): Record<string, unknown> {
			metadata_map.set($, full_metadata); 
			return full_metadata;
		},
		add_metadata($: GraphNode, partial_metadata: Record<string, unknown>): Record<string, unknown> {
			let old_metadata = metadata_map.get($) ?? {};
			let new_metadata = Object.assign(old_metadata, partial_metadata);
			metadata_map.set($, new_metadata);
			return new_metadata;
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


/*

 888888ba                      dP      d888888P                     
 88    `8b                     88         88                        
a88aaaa8P' .d8888b. 88d888b. d8888P       88    dP  dP  dP .d8888b. 
 88        88'  `88 88'  `88   88         88    88  88  88 88'  `88 
 88        88.  .88 88         88         88    88.88b.88' 88.  .88 
 dP        `88888P8 dP         dP         dP    8888P Y8P  `88888P' 
                                                                    
                                                                    
# Part Two

Given that the nodes are on a unit grid, given locations for nodes 1, 2, and 3, you can discern the coordinates of node 2026.

## First thoughts

Ha, I see where I could have set my self up a bit more with my part one. Oh well.

### phase 1 - find a corner
- find a corner

### phase 2 - sweep x

- traverse down one wall setting their x values to 0, add all of them to another queue
- traverse that new queue
	- for unvisited connections, set x to this x + 1, then add to queue for traversal

### phase 3 - sweep y

- traverse down the other wall setting their y values to 0, add all of them to another queue
- traverse that new queue
	- for unvisited connections, set y to this y + 1, then add to queue for traversal

### Phase 4 - align diffs

- find the difference vector between the nodes in the internal coordinate system
- compare to the difference vector of the external coordinate system, to establish a way to transform from one to the other
  - x and y axes could be swapped
  - x and or y axes could be inverted (e.g. `WALL_LENGTH - x`)
  - That is basically the same as rotating 90deg and flipping across an axis
- find node 2026, and then convert it's internal coordinate to an external coordinate

## Continuation

Well, I decided that I wanted to have a more perscriptive way of traversing the graph since I was getting thing mixed up earlier.

Now I've got the `explore_graph()` function :)

I had the metadata stuff in the `explore_graph()` but realized it should actually live in the graph itself.

Getting to figuring out how to determine how to convert from the internal to external coordinate systems

I think that I *technically* "want" to do matrix math, but I might just write them out manually to just be done with it.

Did it manually, did the vector math stuff too, and then forgot a break in my loop XD oof.

## Submissions

### 28,53

That was it :)

*/

type GraphExplorer = (options: {
	current_node: GraphNode, 
	enqueue: (node_to_enqueue: GraphNode) => void,
	get_metadata: (source_node: GraphNode) => undefined | Record<string, unknown>,
	add_metadata: (source_node: GraphNode, partial_metadata: Record<string, unknown>) => Record<string, unknown>,
	set_metadata: (source_node: GraphNode, full_metadata: Record<string, unknown>) => Record<string, unknown>,
	response: (result?: unknown ) => void
 }) => unknown;

export function explore_graph(
	{ graph, starting_node, processor, queue = [], mode = 'breadth' }
	: {
		graph: MyGraph,
		processor: GraphExplorer, 
		mode?: 'breadth' | 'depth'
	} & (
		  {starting_node: GraphNode, queue?: Array<GraphNode>}
		| {queue: Array<GraphNode>, starting_node?: GraphNode}
	)
){
	const DEQUEUE_FROM = {
		'breadth': $ => $.shift(),
		'depth': $ => $.pop()
	} as const satisfies {[m in typeof mode]: <T>($: T[]) => T | undefined};

	if (starting_node){
		if (mode === 'breadth') { queue.unshift(starting_node); }
		if (mode === 'depth') { queue.push(starting_node); }
	}

	const enqueue = ($: GraphNode) => queue.push($);

	const {add_metadata, get_metadata, set_metadata} = graph;

	let current_node: GraphNode | undefined;
	let result: unknown;
	let halt_iteration = false;
	let ITERATION_LIMIT = 1_000_000;
	let iteration_count = 0;
	while (
		(halt_iteration === false)
		&& (iteration_count++ < ITERATION_LIMIT)
		&& (current_node = DEQUEUE_FROM[mode](queue))
	){
		const response = ($: unknown) => {
			result = $;
			halt_iteration = true;
		};

		processor({current_node, enqueue, response, add_metadata, get_metadata, set_metadata});
	}
	return result;
}

export function part_two(
	connections_string: string,
	known_locations: Array<{id: number, x: number, y: number}>,
	query_node_id: number
): string {
	let g = graph_from_connections(connections_string);
	const WALL_LENGTH = Math.floor(Math.sqrt(g.size));
	let starting_corner = find_a_corner_node(g);
	if (!starting_corner) throw "Couldn't find corner";

	g.set_metadata(starting_corner, {x: 0, y: 0});
	
	let [first_x_node] = [...starting_corner?.connections ?? []];
	if (!first_x_node) throw "Couldn't find x node";
	g.set_metadata(first_x_node, {x: 1, y: 0});
	
	const x_axis_node_list: GraphNode[] = [starting_corner];
	explore_graph({
		graph: g,
		starting_node: first_x_node,
		processor({current_node, enqueue, response}){
			// Other filters guarantee we're only ever traversing this axis
			x_axis_node_list.push(current_node);

			// the next corner node
			if (current_node.connections.size === 2){ return response(); }

			let current_metadata = g.get_metadata(current_node) ?? {};
			let current_x = current_metadata.x as number ?? 0;
			
			for (let connected_node of current_node.connections){
				// Ignore inside of square
				if (connected_node.connections.size > 3) { continue; }
				if ('x' in (g.get_metadata(connected_node) ?? {})) { continue; }

				g.add_metadata(connected_node, {x: current_x + 1, y: 0});
				enqueue(connected_node);
			}
		}
	});

	// flood fill the remaining nodes
	explore_graph({
		graph: g,
		queue: x_axis_node_list,
		processor({current_node, enqueue}){
			let {
				x: current_x = 0, 
				y: current_y = 0
			} = g.get_metadata(current_node) as { x: number; y: number; } ?? {};

			for (let neighbor of current_node.connections){
				let neighbor_metadata = g.get_metadata(neighbor) ?? {};
				if ('x' in neighbor_metadata && 'y' in neighbor_metadata){
					continue;
				}
				enqueue(neighbor);
				neighbor_metadata.x ??= current_x;
				neighbor_metadata.y ??= current_y + 1;
				g.set_metadata(neighbor, neighbor_metadata);
			}
		}
	});

	console.log(
		[...g.nodes()]
		.sort((a,b) => a.id - b.id)
		.map(n => {
			let m = g.get_metadata(n) as {x: number; y: number;};
			return `  ${n.id.toString().padStart(2,' ')}: (${m.x.toString().padStart(2,' ')},${m.y.toString().padStart(2,' ')})`;
		})
		.join('\n')
	)

	interface Vector { x: number; y: number};
	type Tx = (i: Vector) => Vector;
	const tx_list: Array<Tx> = [
		/** no swap, no inversion */
		(i) => ({x: i.x, y: i.y}),
		/** no swap, x inversion */
		(i) => ({x: (WALL_LENGTH - 1 - i.x), y: i.y}),
		/** no swap, y inversion */
		(i) => ({x: i.x, y: (WALL_LENGTH - 1 - i.y)}),
		/** no swap, x & y inversion */
		(i) => ({x: (WALL_LENGTH - 1 - i.x), y: (WALL_LENGTH - 1 - i.y)}),

		/** swapped, no inversion */
		(i) => ({x: i.y, y: i.x}),
		/** swapped, x inversion */
		(i) => ({x: i.y, y: (WALL_LENGTH - 1 - i.x)}),
		/** swapped, y inversion */
		(i) => ({x: (WALL_LENGTH - 1 - i.y), y: i.x}),
		/** swapped, x & y inversion */
		(i) => ({x: (WALL_LENGTH - 1 - i.y), y: (WALL_LENGTH - 1 - i.x)}),
	];

	function vector_diff(source: Vector, destination: Vector): Vector {
		return {
			x: destination.x - source.x,
			y: destination.y - source.y
		}
	}

	function vector_add(a: Vector, b: Vector){
		return {
			x: a.x + b.x,
			y: a.y + b.y
		}
	}

	function vector_equal(a: Vector, b: Vector){
		return a.x === b.x && a.y === b.y;
	}

	let diff_to_external: Vector | undefined;
	let tx_to_external: Tx | undefined;
	tx_loop: for (let tx of tx_list){
		diff_to_external = undefined;
		external_position_loop: for (let external of known_locations){
			let internal = g.get_metadata(g.get(external.id)) as {x: number; y: number;};
			let txd = tx(internal);
			let this_diff = vector_diff(txd, external);
			console.log(`(${external.x},${external.y})_ex - (${txd.x},${txd.y})_txd = (${this_diff.x},${this_diff.y})`);
			if (!diff_to_external){
				diff_to_external = this_diff;
				continue external_position_loop;
			}
			if (!vector_equal(diff_to_external, this_diff)){
				continue tx_loop
			}
		}
		tx_to_external = tx;
		break; // gosh dangit. forgot this break and it wrecked it XD
	}
	if (!diff_to_external) throw "No diff to external!";
	if (!tx_to_external) throw "No transform to external!";

	console.log('tx: ', tx_to_external.toString());
	console.log(`diff: (${diff_to_external.x}, ${diff_to_external.y})`);

	for (let external of known_locations){
		let internal = g.get_metadata(g.get(external.id)) as {x: number; y: number;};
		let txd = tx_to_external(internal);
		let res = vector_add(txd, diff_to_external);
		console.log(`  node ${external.id}:`)
		console.log(`    tx((${internal.x},${internal.y})) = (${txd.x},${txd.y})`);
		console.log(`    + (${diff_to_external.x}, ${diff_to_external.y}) = (${res.x},${res.y})`)
	}

	let query_node_internal = g.get_metadata(g.get(query_node_id)) as {x: number; y: number;};
	let query_node_external = vector_add(tx_to_external(query_node_internal), diff_to_external);

	return `${query_node_external.x},${query_node_external.y}`;
}

function find_a_corner_node(g: MyGraph){
	for (let n of g.nodes()){
		if (n.connections.size === 2){
			return n;
		}
	}
}