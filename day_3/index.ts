/*

# Task
Given a grid of 141x141 "." or "#", find the count of squares with a "#" at each corner

# First impression
I think this is a naive approach and there might be some fancy math I could do instead.
- Traverse 140x140 grid for top-left corner candidates
- If the cell is "#"
	- Traverse row to the right for top-right corner candidates
	- if cell is "#"
		- if bottom corner positions are also "#"
			- increment count

It's really not that bad, it's O(n^2), but I don't mind... or is it n*log(n) because it's not traversing the whole thing again... I don't remember

answer was 349. Got it on first try :)
*/

import { readFile } from 'node:fs/promises';
import { expect } from 'bun:test';

type Sheet = ('.' | '#')[][];

function to_sheet(str: string): Sheet {
	return str
	.trim()
	.split('\n')
	.map(row => row.split('')) as unknown as Sheet;
}

const puzzle_input_string = await readFile('./puzzle_input.txt').then(r => r.toString())

function part_one(sheet_str: string): number {
	const sheet = to_sheet(sheet_str);
	
	let result = 0;

	const GRID_DIM = sheet.length;
	
	// Everything is symetrical, so sheet[x][y] vs [y][x] doesn't matter as long as I'm consistent
	// I choose sheet[x][y]

	for (let tl_x = 0; tl_x < GRID_DIM - 1; tl_x++){
		for (let tl_y = 0; tl_y < GRID_DIM - 1; tl_y++){
			if (sheet[tl_x]?.[tl_y] !== "#" ) continue;

			const max_size = GRID_DIM - Math.max(tl_x, tl_y);
			for (let size = 1; size < max_size; size++){
				if (sheet[tl_x + size]?.[tl_y] !== "#") continue;
				if (sheet[tl_x]?.[tl_y + size] !== "#") continue;
				if (sheet[tl_x + size]?.[tl_y + size] !== "#") continue;
				result++;
			}
		}
	}
	return result;
}

expect(part_one(`
#...#
.....
.....
.....
#...#
`)).toBe(1);

expect(part_one(`
.#..#
.....
.....
.#..#
.....
`)).toBe(1);

expect(part_one(`
.....
.....
.##..
.##..
.....
`)).toBe(1);

expect(part_one(`
#.###
.##.#
##.##
.#.#.
.##.#
`)).toBe(1);


expect(part_one(`
#..#
.##.
.##.
#..#
`)).toBe(2);

expect(part_one(`
#...#
.....
..#.#
.....
#.#.#
`)).toBe(2);

expect(part_one(`
#...#..
.......
..#...#
.......
#...#..
.......
..#...#
`)).toBe(2);

expect(part_one(`
.##..
.##.#
.....
#.##.
..##.
`)).toBe(2);

expect(part_one(`
#.#.#
.....
#.#.#
.....
#.#.#
`)).toBe(5);

expect(part_one(`
#####
#####
#####
#####
#####
`)).toBe(30);

console.log("PART ONE: ",part_one(puzzle_input_string))