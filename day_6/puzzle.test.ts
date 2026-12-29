import { describe, expect, it } from 'bun:test';
import { create_graph, find_center_node, graph_from_connections, part_one } from '.';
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
1--2--3--4--5
|  |  |  |  |
6--7--8--9--10
|  |  |  |  |
11-12-13-14-15
|  |  |  |  |
16-17-18-19-20
|  |  |  |  |
21-22-23-24-25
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
})