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

It's really not that bad, it's O(n^2), but I don't mind
*/

import { readFile } from 'node:fs/promises';
import { expect } from 'bun:test';

type Sheet = ('.' | '#')[][];

function to_sheet(str: string): Sheet {
	return str
	.trim()
	.split('\n')
	.map(row => row.split('') as ('.' | '#')[]);
}

const puzzle_input_string = await readFile('./puzzle_input.txt').then(r => r.toString())
const tree_sheet = to_sheet(puzzle_input_string);


function part_one(sheet_str: string): number {
	const sheet = to_sheet(sheet_str);
	return 0;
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