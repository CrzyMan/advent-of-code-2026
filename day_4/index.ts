/*

88888888ba                                     ,ad8888ba,                           
88      "8b                         ,d        d8"'    `"8b                          
88      ,8P                         88       d8'        `8b                         
88aaaaaa8P' ,adPPYYba, 8b,dPPYba, MM88MMM    88          88 8b,dPPYba,   ,adPPYba,  
88""""""'   ""     `Y8 88P'   "Y8   88       88          88 88P'   `"8a a8P_____88  
88          ,adPPPPP88 88           88       Y8,        ,8P 88       88 8PP"""""""  
88          88,    ,88 88           88,       Y8a.    .a8P  88       88 "8b,   ,aa  
88          `"8bbdP"Y8 88           "Y888      `"Y8888Y"'   88       88  `"Ybbd8"'  

# My Summary
Given a code as a sequence of known and unknown characters, provide back the smallest sequence of characters that, when repeated, would match the key.
e.g.
- rgbrgbrgbr -> rgb
- ?rv -> vr
- o??v???y -> ovyvo

Then, do that for a list of codes and sum the length of those minimal sequences.

# First thoughts on how to find the sequence for a 
For every substring size (m), up to the length of the code (l)
  For every n'th subsequent chunk of size m,
    For every i'th character in the chunk
      If every char at n*m+i is the same or unknown
	    Then, that's the sequence
	  	Otherwise, we move on to the next substring size

Short strings, so I'm really not worried about how poorly this scales on a per-code basis

Another way to put this is to pick a window size and keep sliding it over the code by one "window" at a time.
  If the code has a character where the window doesn't, add it to the window.
  If the code and the window don't match, try the next window size
  If you get to the end and there was never a mismatch, your filled window is your sequence.

# First submission
13,364 -> too high... I'll log out some samples... 
Input codes have \r which means the file had \r\n and I expected \n. All good. Just trim and filter each code to be safe.

# Second Submission
7936 -> Woo! Got it
*/

import {expect} from 'bun:test';
import {readFile} from 'node:fs/promises';

const input_string = await readFile('./puzzle_input.txt').then(r => r.toString());

function part_one(codes_string: string): number {
	let codes_array = codes_string.split('\n').map(c => c.trim()).filter(c => c);
	let length_sum = 0;
	let count = 0;
	for (let code of codes_array){
		if (count++ < 10){
			// console.log(`${code} -> ${get_min_sequence(code)}`)
		}
		length_sum += get_min_sequence(code).length;
	}
	return length_sum;
}

const debug = false;
function log(...args: any){
	if (debug){
		console.log(...args);
	}
}

function get_min_sequence(code: string): string {
	log('\n');
	log(`Checking: "${code}"`);
	// forgive me father for I have sinned, but loop labels are useful sometimes
	chunk_length_loop: for (let chunk_length = 1; chunk_length <= code.length; chunk_length++){
		log('  chunk size: ', chunk_length);
		
		let result_candidate = Array(chunk_length).fill("?");
		const chunk_count = Math.ceil(code.length/chunk_length);
		
		chunk_idx_loop: for (let chunk_idx = 0; chunk_idx < chunk_count; chunk_idx++){
			log('    chunk idx: ', chunk_idx);

			offset_loop: for (let char_offset = 0; char_offset < chunk_length; char_offset++){
				log('      offset: ', char_offset);

				const code_idx = chunk_idx*chunk_length + char_offset;
				if (code_idx > code.length - 1){
					log('        reached end');
					break offset_loop;
				}

				if (code[code_idx] === '?' && result_candidate[char_offset] === '?'){
					log('        both ?, next offset');
					continue offset_loop;
				}

				if (code[code_idx] !== '?' && result_candidate[char_offset] === '?'){
					result_candidate[char_offset] = code[code_idx]
					log(`        injecting '${code[code_idx]}' into ${char_offset} index of result => "${result_candidate.join('')}"`);
					continue offset_loop;
				}

				if (code[code_idx] === '?' && result_candidate[char_offset] !== '?'){
					log(`        have candidate, but code spot unknown`);
					continue offset_loop;
				}

				if (
					code[code_idx] !== '?'
					&& result_candidate[char_offset] !== '?' 
					&& code[code_idx] !== result_candidate[char_offset]
				){
					log(`        expected idx ${code_idx} to be "${result_candidate[char_offset]}" but was "${code[code_idx]}"`);
					
					continue chunk_length_loop;
				}
			}
			if (chunk_idx === chunk_count - 1){
				log(`    Reached end of code with: "${result_candidate.join('')}"`);
			}
		}
		log("  result: ", result_candidate.join('').replaceAll('?', 'r'))
		return result_candidate.join('').replaceAll('?', 'r');
	}
	return '';
}

expect(get_min_sequence('rgbrgbrgbr')).toBe('rgb')
expect(get_min_sequence('?rv')).toBe('vr')
expect(get_min_sequence('o??v???y')).toBe('oryvr')
expect(get_min_sequence('??bg?v??')).toBe('rvbg')
expect(get_min_sequence('??b?????')).toBe('b')
expect(get_min_sequence('???')).toBe('r')

console.log('PART ONE: ', part_one(input_string));

/*

88888888ba                                   888888888888                            
88      "8b                         ,d            88                                 
88      ,8P                         88            88                                 
88aaaaaa8P' ,adPPYYba, 8b,dPPYba, MM88MMM         88 8b      db      d8  ,adPPYba,   
88""""""'   ""     `Y8 88P'   "Y8   88            88 `8b    d88b    d8' a8"     "8a  
88          ,adPPPPP88 88           88            88  `8b  d8'`8b  d8'  8b       d8  
88          88,    ,88 88           88,           88   `8bd8'  `8bd8'   "8a,   ,a8"  
88          `"8bbdP"Y8 88           "Y888         88     YP      YP      `"YbbdP"'   

LOL, okay, now the string is long. Same as part one but, instead of it's actually just one big long code...
We'll see how my algo does... HA! 5.3s! Sheeesh. I mean, it's basically what I expected 😅

# First Submission
1532 -> Got it! Woo!

*/

function part_two(raw_code: string){
	let whole_code = raw_code.replaceAll(/\s/g, ""); // easier than splitting it up XD
	let min_sequence = get_min_sequence(whole_code);
	return min_sequence.length;
}

const start = performance.now();
console.log("PART TWO: ", part_two(input_string));
const end = performance.now();
console.log("  duration (ms): ", (end - start));