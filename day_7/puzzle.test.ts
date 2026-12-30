/*

A is at 10606,13707
B is +17,-161 from A
C is -91,+60 from D
E is at 10379,13888
G is +0,-0 from H
SHOVEL is between F and C
F is at 9960,13817
D is between E and B

// Therefore
SHOVEL is at 10185,13797

*/

import { expect, describe, it } from 'bun:test';
import { line_to_equation_definitions, calculate_token_value_from_lines, calculate_token_value_from_lines_with_linear_algebra } from '.';
import { readFile } from 'node:fs/promises';

describe.skip('line_to_equation_definitions', () => {
	it('should be able to parse each line type', () => {
		expect(
			line_to_equation_definitions('A is at 10606,13707')
		).toEqual(
			[
				{target: {token: 'A_x', multiplier: 1}, sources: [], constant: 10606},
				{target: {token: 'A_y', multiplier: 1}, sources: [], constant: 13707},
			]
		);

		expect(
			line_to_equation_definitions('B is +17,-161 from A')
		).toEqual(
			[
				{target: {token: 'B_x', multiplier: 1}, sources: [{token: 'A_x', multiplier: -1}], constant: 17},
				{target: {token: 'B_y', multiplier: 1}, sources: [{token: 'A_y', multiplier: -1}], constant: -161},
			]
		);

		expect(
			line_to_equation_definitions('D is between E and B')
		).toEqual(
			[
				{target: {token: 'D_x', multiplier: 2}, sources: [{token: 'E_x', multiplier: -1}, {token: 'B_x', multiplier: -1}], constant: 0},
				{target: {token: 'D_y', multiplier: 2}, sources: [{token: 'E_y', multiplier: -1}, {token: 'B_y', multiplier: -1}], constant: 0},
			]
		);
	});
});

describe.skip('lines_to_equation_matrix_info', () => {
	it('should recursively calculate shovel value in part one example', () => {
		expect(calculate_token_value_from_lines(`
			A is at 10606,13707
			B is +17,-161 from A
			C is -91,+60 from D
			E is at 10379,13888
			G is +0,-0 from H
			SHOVEL is between F and C
			F is at 9960,13817
			D is between E and B
		`, 'SHOVEL')).toEqual({x: 10185, y: 13797})
	});
	it('should recursively calculate shovel value in part one example', async () => {
		let input_text = await readFile('./day_7/puzzle_input.txt').then(r => r.toString());
		let shovel_pos = calculate_token_value_from_lines(input_text, "SHOVEL");
		console.log(`PART ONE: ${shovel_pos.x},${shovel_pos.y}`);
		expect(shovel_pos).not.toBeUndefined();
	});
	
});

describe('PART TWO', () => {
	it.skip('part one example with matrices', () => {
		expect(calculate_token_value_from_lines_with_linear_algebra(`
			A is at 10606,13707
			B is +17,-161 from A
			C is -91,+60 from D
			E is at 10379,13888
			G is +0,-0 from H
			SHOVEL is between F and C
			F is at 9960,13817
			D is between E and B
		`, 'SHOVEL')).toEqual({x: 10185, y: 13797})
	});
	it.skip('calculate X value with matrices', async () => {
		let input_text = await readFile('./day_7/puzzle_input.txt').then(r => r.toString());
		let token_pos = calculate_token_value_from_lines_with_linear_algebra(input_text, "X");
		console.log(`PART TWO: ${token_pos.x},${token_pos.y}`);
		expect(token_pos).not.toBeUndefined();
	});
	it('Example from the internet', () => {
		const lines = `
			A is at 0,0
			D is at 2,0
			A is between B and C
			D is between B and E
			C is between D and E
		`;

		for (let char of "ABCDE".split('')){
			let pos = calculate_token_value_from_lines_with_linear_algebra(lines, char)
			console.log(`"${char}" => (${pos.x},${pos.y})`);
		}

		expect(calculate_token_value_from_lines_with_linear_algebra(lines, "C")).toEqual({x: 0, y: 0});
	});
	it.skip('should recursively calculate stuff', async () => {
		let input_text = await readFile('./day_7/puzzle_input.txt').then(r => r.toString());
		let shovel_pos = calculate_token_value_from_lines(input_text, "HQTN");
		console.log(`PART TWO (recurse): ${shovel_pos.x},${shovel_pos.y}`);
		expect(shovel_pos).not.toBeUndefined();
	});
})