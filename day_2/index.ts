/*
 * My interpretation of the day 2 puzzle
 * 
 * - There is an circular array of "r", "o", "y", "g", "b", and "v" ("roygbv").
 * - You are given an element to start your pointer on
 * - You are then given an element where, until you get to the **next one**, step forward through the array
 * - You are given an ordered array of elements to seek.
 * - Once you've seeked to every element, how many steps will have been taken?
 * 
 */

/*
 * First thought: 
 * 	Where `n` is the length of the input, generate an string that is filled with `n` segments of "roygbv". For each element to seek, increment the pointer till you get there, then return the final position.
 * Close second:
 * 	Nah, it's a well defined sequence so I can just use a lookup table to find the "distance" between each element and the one after it, and sum those distances.
 *	dist += distance_lookup[current_char][next_char];
 * 	My brain also desperately wants to do some sort of fancy bit manipulation, but that still requires parsing the input, and I think it looses because there's a decent amount more processing in the moment, not just in the initial setup.
 *  ... I still might do it...
 * 
 * What I expect:
 *  You step 1-6 times per item in the sequence. Given an even distribution, I'd expect the average to be 3.5 steps.
 * 	I have 1068 steps. 1068 * 3.5 = 3,738. I'll guess a margin of <10% from no-where. For easier math, let's call 3700 +- 300 => 3400 - 4000.
 * 
 * First Submission:
 * 	3936 -> too low, which is interesting compared to my estimation.
 * 	I better check against their examples... "roygbv" gave 5 but should have been 11... that's exactly off by the first step... oh yeah, that makes sense
 * 	I was treating the sequence as positions, but it's actually all positions **AFTER** the starting position. I'll just prepend with that...
 *  3937 -> still too low????.... hmmm
 * 
 * ...
 * 
 * Okay... I officially hate the formatting on the site...
 * I couldn't tell that I actually got it right, and ended up resubmitting and part 2 was wrong... they really should make that more obvious.
 */

import { readFile } from 'node:fs/promises';
import { pipe } from '../utils';
let input_text = await readFile('./puzzle_input.txt').then(r => r.toString())

/* setup lookup table */
const SEQUENCE = ["r" , "o" , "y" , "g" , "b" , "v"] as const;
type SequencePart = typeof SEQUENCE[number];
const CHAR_INDEXES: {[char in SequencePart]: number} = pipe(
	SEQUENCE,
	$ => $.map((char, idx) => [char, idx]),
	$ => Object.fromEntries($)
);

const DISTANCE_TABLE: {[start in SequencePart]?: {[end in SequencePart]?: number}} = {};
for (let start_char of SEQUENCE){
	for (let end_char of SEQUENCE){
		const start_idx = CHAR_INDEXES[start_char];
		const end_idx = CHAR_INDEXES[end_char];
		let distance = end_idx - start_idx;
		if (distance <= 0) {
			distance += SEQUENCE.length;
		}

		DISTANCE_TABLE[start_char] ??= {};
		DISTANCE_TABLE[start_char][end_char] = distance;
	}
}


function part_one(sequence: string): number {
	// Add our starting position 
	sequence = "r" + sequence;
	let steps = 0;
	for (let idx = 0; idx < sequence.length - 1; idx++){
		let [start_char, end_char] = [sequence[idx], sequence[idx+1]];
		// @ts-expect-error it's there, I promise
		steps += DISTANCE_TABLE[start_char][end_char];
	}
	return steps;
}

console.log("PART 1:")
console.log(`For "roygbv": ${part_one("roygbv")}`); // gave 5 initially... oh... I see it. I wasn't accounting for my original position. Now giving 11
console.log(`For "vbgyor": ${part_one("vbgyor")}`); // should be 30
console.log(`For "vvvvvv": ${part_one("vvvvvv")}`); // should be 35

console.log(`Number of steps: ${part_one(input_text)}`);


/*
 * PART TWO
 * My Summary:
 * 	There's a way to re-arrage any sequence to maximize the the number of steps. 
 * 	Do that, and then how many steps are there?
 * 
 * My Thoughts:
 * - The most number of steps possible is 6 when you go all the way around the chain to get back to the start
 * - The next most number of steps possible is when you go all the way around, minus one. An effective "backwards" step.
 * - I figure that sorting them in reverse traversal order, starting with r, ought to net the largest number of total steps.
 * 
 * Since we're sorting the items, most steps will be 6, and it'll be one less between each segment (-1 * 5 = -5). Given that, ballpark is 1068 * 6 = 6408. 
 * It was 6397, which is ((1068-1) * 6) - (1 * 5), and that feels right. 1068-1 makes enough sense because I'm actually measuring the transitions between states, and that's n-1.
 */

/** "roygbv", iterated backwards from "r" */
const MOST_STEPS_ORDER = ["r", "v", "b", "g", "y", "o"];
const MOST_STEPS_INDEX_LOOKUP = pipe(
	MOST_STEPS_ORDER
	.map((char, idx) => [char, idx]),
	$ => Object.fromEntries($)
);
function part_two(sequence: string): number {
	const most_steps_sequence = sequence
		.split('')
		.sort((a,b) => MOST_STEPS_INDEX_LOOKUP[a] - MOST_STEPS_INDEX_LOOKUP[b])
		.join("");

	return part_one(most_steps_sequence);
}

console.log('\n\nPART 2:')
console.log(`For "vrvbvg": ${part_two("vrvbvg")}`); // Should be 33
console.log(`For "groovyyoyo": ${part_two("groovyyoyo")}`); // Should be 55
console.log(`For "roygbvroygbvroygbv": ${part_two("roygbvroygbvroygbv")}`); // should be 103

console.log(`Number of steps: ${part_two(input_text)}`);