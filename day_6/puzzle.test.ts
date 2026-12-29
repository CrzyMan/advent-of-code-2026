import { describe, expect, it } from 'bun:test';
import { create_graph, explore_graph, find_center_node, graph_from_connections, part_one, part_two } from '.';
import { readFile } from 'node:fs/promises';

const part_one_example_connections = `7-8
6-9,8
1-4,6
5-7,6,2
9-2,4
3-1
8-3`;
const part_one_example_graph_size = 9;
/*
4--9--2
|  |  |
1--6--5
|  |  |
3--8--7
*/

/*
i → x       y ← e
↓ 1--2--3--4--5 ↓
y |  |  |  |  | x
  6--7--8--9--10
  |  |  |  |  |
  11-12-13-14-15
  |  |  |  |  |
  16-17-18-19-20
  |  |  |  |  |
  21-22-23-24-25
i_to_e(i) => (x = y, y = inverted x)
e = i_to_e(i) + d
d = (10,10)

e - i_to_e(i) = d
*/
let BIGGER_EXAMPLE_CONNECTIONS = ``;
for (let x = 0; x <= 4; x++){
	for (let y = 0; y <= 4; y++){
		let self_id = 1 + x + y*5;
		let neighbors = [];
		if (x > 0){ neighbors.push(1 + (x-1) + y*5); }
		if (x < 4){ neighbors.push(1 + (x+1) + y*5); }
		if (y > 0){ neighbors.push(1 + x + (y-1)*5); }
		if (y < 4){ neighbors.push(1 + x + (y+1)*5); }
		BIGGER_EXAMPLE_CONNECTIONS += `\n${self_id}-${neighbors.join(',')}`;
	}
}
const BIGGER_EXAMPLE_SIZE = 25;

describe('graph_from_connections', () => {
	describe('part one example', () => {
		const g = graph_from_connections(part_one_example_connections);
		it('should connect items', () => {
			expect(g.get(6).connections.has(g.get(8))).toBeTrue();
			expect(g.get(3).connections.has(g.get(8))).toBeTrue();
			expect(g.get(6).connections.has(g.get(3))).toBeFalse();
		});
		it('should be of correct size', () => {
			expect(g.size).toBe(part_one_example_graph_size);
		});
	});
	describe('bigger example', () => {
		const g = graph_from_connections(BIGGER_EXAMPLE_CONNECTIONS);
		it('should connect items', () => {
			expect(g.get(1).connections.has(g.get(6))).toBeTrue();
			expect(g.get(6).connections.has(g.get(7))).toBeTrue();
			expect(g.get(1).connections.has(g.get(7))).toBeFalse();
		});
		it('should be of correct size', () => {
			expect(g.size).toBe(BIGGER_EXAMPLE_SIZE);
		});
	});
});

describe('explore_graph', () => {
	it("should find corner", () => {
		const g = graph_from_connections(BIGGER_EXAMPLE_CONNECTIONS);
		const starting_node = g.get(7);
		let corner = explore_graph({
			graph: g,
			starting_node,
			processor: ({current_node, enqueue, add_metadata, get_metadata, response}) => {
				if (current_node.connections.size === 2){
					return response(current_node);
				}
				add_metadata(current_node, {visited: true});
				for (let connected_node of current_node.connections){
					if (get_metadata(connected_node)?.visited === true) continue;
					
					enqueue(connected_node);
				}
			}
		});
		// It's closest to 1
		expect(corner).toBe(g.get(1));
	});
});

describe('find_center_node', () => {
	it('should match part one example', () => {
		const g = graph_from_connections(part_one_example_connections);
		const n = find_center_node(g);
		expect(n).toBe(g.get(6));
	});
	it('should match bigger example', () => {
		const g = graph_from_connections(BIGGER_EXAMPLE_CONNECTIONS);
		const n = find_center_node(g);
		expect(n).toBe(g.get(13));
	});
});

describe('PART ONE', async () => {
	const PART_ONE_INPUT = await readFile('./day_6/puzzle_input.txt').then(r => r.toString());
	console.log("PART ONE: ", part_one(PART_ONE_INPUT).id);
});

describe('PART TWO', () => {
	it('should work on small example', () => {
		expect(part_two(
			part_one_example_connections, 
			[
				{id: 1, x: 11, y: 20},
				{id: 2, x: 10, y: 22},
				{id: 3, x: 12, y: 20},
			],
			7
		)).toBe("12,22")
	});
	it('should work on big example', () => {
		expect(part_two(
			BIGGER_EXAMPLE_CONNECTIONS,
			[
				{id: 5, x: 10, y: 10},
				{id: 11, x: 12, y: 14},
				{id: 25, x: 14, y: 10}
			], 
			1
		)).toBe("10,14");
	});
	it('should work on actual input', async () => {
		const PART_ONE_INPUT = await readFile('./day_6/puzzle_input.txt').then(r => r.toString());
		console.log("PART TWO: ", part_two(
			PART_ONE_INPUT, 
			[
				{id: 1, x: 47, y: 30},
				{id: 2, x: 29, y: 59},
				{id: 3, x: 56, y: 35},
			],
			2026
		));
	});
})