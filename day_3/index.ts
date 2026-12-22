/*

88888888ba                                     ,ad8888ba,                           
88      "8b                         ,d        d8"'    `"8b                          
88      ,8P                         88       d8'        `8b                         
88aaaaaa8P' ,adPPYYba, 8b,dPPYba, MM88MMM    88          88 8b,dPPYba,   ,adPPYba,  
88""""""'   ""     `Y8 88P'   "Y8   88       88          88 88P'   `"8a a8P_____88  
88          ,adPPPPP88 88           88       Y8,        ,8P 88       88 8PP"""""""  
88          88,    ,88 88           88,       Y8a.    .a8P  88       88 "8b,   ,aa  
88          `"8bbdP"Y8 88           "Y888      `"Y8888Y"'   88       88  `"Ybbd8"'  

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

/*

88888888ba                                   888888888888                            
88      "8b                         ,d            88                                 
88      ,8P                         88            88                                 
88aaaaaa8P' ,adPPYYba, 8b,dPPYba, MM88MMM         88 8b      db      d8  ,adPPYba,   
88""""""'   ""     `Y8 88P'   "Y8   88            88 `8b    d88b    d8' a8"     "8a  
88          ,adPPPPP88 88           88            88  `8b  d8'`8b  d8'  8b       d8  
88          88,    ,88 88           88,           88   `8bd8'  `8bd8'   "8a,   ,a8"  
88          `"8bbdP"Y8 88           "Y888         88     YP      YP      `"YbbdP"'   

Squares can be "rotated". So, the vector betwen the "top left" and "top right" corners don't need to be orthogonal to the axes

# First thoughts
So, I think the way to do this is to tread part one as an optimizationn/simpliplification that was allowed thanks to the orthogonal assumption.

If we find a given corner, and then search for a candidate "other" corner, that would be enough to define where the other two corners would be, which is verifiable. Similar process, just another dimension to it.

Prior to this, the points being units of d from the origin
(x, y), (x+d, y), (x, y+d), (x+d, y+d)

Now, they are at
(x, y), (x+dx, y+dy), (x-dy, y+dx), (x+dx-dy, y+dy+dx)

which is the same thing, but assuming dy = 0

Part of me really wants to use irrational numbers for this rotation...
... or matrix multiplication... but that sounds way worse than just doing what I've written above

Okay, the limits and assumptions

Assume:
	dx >= 0 // THIS WAS WRONG GAHHHH
	dy >= 0
	dx + dy > 0

Limits:
(and then solve in terms of dx and dy)
	x + dx <= grid_dim 		=> dx <= grid_dim - x
	y + dy <= grid_dim 		=> dy <= grid_dim - y
	0 <= x - dy				=> dy <= x
	y + dx <= grid_dim		=> dx <= grid_dim - y
	0 <= x + dx - dy		=> dy <= x + dx
						   	   dx >= dy - x
	x + dx - dy <= grid_dim	=> dx <= grid_dim - x + dy
							   dy >= x + dx - grid_dim
	y + dy + dx <= grid_dim	=> dx <= grid_dim - y - dy
							   dy <= grid_dim - y - dx

    // Grouping to make it easier to read
	dx <= grid_dim - x
	dx <= grid_dim - x + dy
	dx <= grid_dim - y
	dx <= grid_dim - y - dy
	dx >= dy - x
	// Eliminate
	grid_dim - x <= grid_dim - x + dy
	grid_dim - y - dy <= grid_dim - y
	// So it's just
	dx <= grid_dim - x
	dx <= grid_dim - y - dy
	dx >= dy - x

	dy <= grid_dim - y
	dy <= grid_dim - y - dx
	dy <= x
	dy <= x + dx
	dy >= x + dx - grid_dim
	// Eliminate
	x <= x + dx
	grid_dim - y - dx <= grid_dim - y
	// So it's just
	dy <= grid_dim - y - dx
	dy <= x
	dy >= x + dx - grid_dim

	// Reduced it down to
	// Max dx
		grid_dim - x
		grid_dim - y - dy
	// Min dx
		0
		dy - x
	// Max dy
		grid_dim - y - dx
		x
	// Min dy
		0
		x + dx - grid_dim


# First submission
2208 was too high. I bet I'm doing some double counting. I'll need to compare against the other tests. I only added the first ones. Oops.

# Second submission
1862 was it. Yeah. I let dx = 0 and that's the same as a 90deg rotation.
*/

function part_two(sheet_str: string): number {
	const sheet = to_sheet(sheet_str);
	
	let result = 0;

	const GRID_DIM = sheet.length;

	// I choose sheet[x][y]

	for (let x = 0; x < GRID_DIM - 1; x++){
		for (let y = 0; y < GRID_DIM - 1; y++){
			if (sheet[x]?.[y] !== "#" ) continue;
			// Min dx
			// 	0
			// 	dy - x
			const min_min_dx = 1;
			// Max dx
			// 	grid_dim - x
			// 	grid_dim - y - dy
			const max_max_dx = GRID_DIM - x;
			for (let dx = min_min_dx; dx < max_max_dx; dx++){
				// Min dy
				// 	0
				// 	x + dx - grid_dim
				const min_dy = Math.max(0, x + dx - GRID_DIM);
				// Max dy
				// 	grid_dim - y - dx
				// 	x
				const max_dy = Math.min(x, GRID_DIM - y - dx);
				for (let dy = min_dy; dy <= max_dy; dy++){
					if (dx === 0 && dy === 0) continue;
					// Check the remaining 3 corners
					// (x+dx, y+dy), (x-dy, y+dx), (x+dx-dy, y+dy+dx)
					if (sheet[x + dx]?.[y + dy] !== "#") continue;
					if (sheet[x - dy]?.[y + dx] !== "#") continue;
					if (sheet[x + dx - dy]?.[y + dy + dx] !== "#") continue;
					result++;
				}
			}
		}
	}
	return result;
}

expect(part_two(`
#...#
.....
.....
.....
#...#
`)).toBe(1);

expect(part_two(`
.#...
....#
.....
#....
...#.
`)).toBe(1);

expect(part_two(`
..#..
.....
#...#
.....
..#..
`)).toBe(1);

expect(part_two(`
....#..
.......
#......
.......
......#
.......
..#....
`)).toBe(1);

expect(part_two(`
#..#..#
.......
.......
#..#..#
.......
.......
#..#..#
`)).toBe(6);

expect(part_two(`
..#....
....#..
.#....#
...#...
#....#.
..#....
....#..
`)).toBe(6);

expect(part_two(`
#.###
.##.#
##.##
.#.#.
.##.#
`)).toBe(5)

expect(part_two(`
#######
#######
#######
#######
#######
#######
#######
`)).toBe(196)

console.log("PART TWO: ",part_two(puzzle_input_string));