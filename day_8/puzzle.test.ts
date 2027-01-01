
import { expect, describe, it, test } from 'bun:test';
import { readFile } from 'node:fs/promises';
import { find_password_with_math, get_password_in_memory } from '.';


/*

# Part 1 example

Seed: abcde
Password start: 60
Password length: 8

Password: dceacbed

*/
/*

# Part 1 input

Seed: nhvfdcbj
Password start: 1241
Password length: 16

Password: ??? -> jbcdhvdfvbcdfnjb

*/

describe('should correctly calculate part one example', () => {
	test('get_password_in_memory', () => {
		expect(get_password_in_memory("abcde", 60, 8)).toBe('dceacbed');
		console.log("PART ONE: ", get_password_in_memory("nhvfdcbj", 1241, 16));
	});
	test('find_password_with_math', () => {
		expect(find_password_with_math("abcde", 60, 8)).toBe('dceacbed');
		expect(find_password_with_math("nhvfdcbj", 1241, 16)).toBe('jbcdhvdfvbcdfnjb');
	});
});
describe('should correctly calculate part one example', () => {
	test('find_password_with_math', () => {
		console.log(
			"PART TWO: ",
			find_password_with_math("nhvfdcbj", 1241 + 100_000_000_000_000, 16)
		)
	});
});