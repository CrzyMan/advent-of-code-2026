/*

 888888ba                      dP       .88888.                    
 88    `8b                     88      d8'   `8b                   
a88aaaa8P' .d8888b. 88d888b. d8888P    88     88 88d888b. .d8888b. 
 88        88'  `88 88'  `88   88      88     88 88'  `88 88ooood8 
 88        88.  .88 88         88      Y8.   .8P 88    88 88.  ... 
 dP        `88888P8 dP         dP       `8888P'  dP    dP `88888P' 

# Part one

## My Summary

Given a set of commands that could be chained together,
for every permutation of at most three commands,
find the resulting value.

Then sum those distinct numbers and present that as the solution.

## First Go Through

My first thought is to have some sort of solution space map, do a breadth-first search of it up to 3 steps, and then record all the nodes.

The key would be the chain result, and the value would be the chain itself. An a shorter chain would supplant a longer one. 

### Submissions

#### 20247

Too low... how much you wanna bet I didn't update the bksp in this file... dang that was at least one reason XD

#### 20258

Still too low, which isn't to surprising. That isn't much higher. However, not sure what is missing
I'm going to print out the solution space in chain-to-val and val-to-chain and see if I can't find anything that is obviously missing
Nothing I could notice. 

## Second Attempt

Okay, next attempt. I'll evaluate all possible chains, record them, and then find the shortest chain per unique value.

... I'm getting 20258 again... dangit! While I was expecting it'd be the same, I hoped it would be different so I could have that to plug in...

Found it! My "1->9" was just my "1->4" again... shucks

I'm upset it was that simple...

### Submissions

#### 20445

That was it! Woo!


*/

import { pipe } from '../utils';


export type Command = {
	key: string;
	toString: () => `[${string}]`;
	exec: (a: string) => string;
};

export type SolutionSpace = {
	[result: string]: Array<string>;
};

export const COMMAND_LIST: Array<Command> = [
	{
		key: 'bksp',
		toString(){return `[${this.key}]`;},
		exec(a){
			let result = a.slice(0,-1)
			if (result === '') return "0";
			return result;
		}
	},
	{
		key: '2',
		toString(){return `[${this.key}]`;},
		exec(a){
			if (a === '0') return '2';
			return a + '2';
		}
	},
	{
		key: '9',
		toString(){return `[${this.key}]`;},
		exec(a){
			if (a === '0') return '9';
			return a + '9';
		}
	},
	{
		key: '0->4',
		toString(){return `[${this.key}]`;},
		exec(a){
			return a.replaceAll('0','4');
		}
	},
	{
		key: '*9',
		toString(){return `[${this.key}]`;},
		exec(a){
			let result = Number(a) * 9;
			return `${result}`;
		}
	},
	{
		key: '/2',
		toString(){return `[${this.key}]`;},
		exec(a){
			let result = Math.floor(Number(a) / 2);
			return `${result}`;
		}
	},
	{
		key: 'oct',
		toString(){return `[${this.key}]`;},
		exec(a){
			return Number(a).toString(8);
		}
	},
	{
		key: '*6',
		toString(){return `[${this.key}]`;},
		exec(a){
			let result = Number(a) * 6;
			return `${result}`;
		}
	},
	{
		key: '1->9',
		toString(){return `[${this.key}]`;},
		exec(a){
			return a.replaceAll('1','9');
		}
	},
];

export function run_chain(command_list: Array<Command>, key_list: Array<string>, starting_value='0'){
	let res = starting_value;
	for (let key of key_list){
		let command = command_list.find(c => [c.key, c.toString()].includes(key));
		if (!command) throw new Error(`Command "${key}" not found`);
		res = command.exec(res);
	}
	return res;
}

export function generate_solution_space(command_list: Array<Command>): SolutionSpace {
	const all_results: Array<{chain: string[], value: string}> = [
		{chain: [], value: "0"}
	];

	for (let step1_command of command_list){
		const step1_key = step1_command.toString();
		const step1_value = step1_command.exec('0');
		all_results.push({chain: [step1_key], value: step1_value});
		for (let step2_command of command_list){
			const step2_key = step2_command.toString();
			const step2_value = step2_command.exec(step1_value);
			all_results.push({chain: [step1_key, step2_key], value: step2_value});
			for (let step3_command of command_list){
				const step3_key = step3_command.toString();
				const step3_value = step3_command.exec(step2_value);
				all_results.push({chain: [step1_key, step2_key, step3_key], value: step3_value});
			}
		}
	}

	const shortest_chain_per_value_map: Record<string, string[]> = {};
	for (let candidate_result of all_results){
		let key = candidate_result.value;
		let existing_chain = shortest_chain_per_value_map[key];
		if (
			   !existing_chain 
			|| existing_chain.length >= candidate_result.chain.length
		){
			shortest_chain_per_value_map[key] = candidate_result.chain;
		}
	}

	return shortest_chain_per_value_map;
}

export function generate_solution_space_1(command_list: Array<Command>): SolutionSpace{
	const solution_space: SolutionSpace = {
		'0': [],
	};

	const space_key_queue = ['0'];
	let next_space_key: string | undefined;

	while ((next_space_key = space_key_queue.shift())){
		let chain_so_far = solution_space[next_space_key] ?? [];
		for (let command_candidate of command_list){
			let next_key = command_candidate.exec(next_space_key);
			if (next_key in solution_space){
				// Chain will either be the same length or longer, so can safely skip
				continue;
			}
			solution_space[next_key] = [...chain_so_far, command_candidate.toString()];

			if (solution_space[next_key].length < 3){
				space_key_queue.push(next_key);
			}
		}
	}

	return solution_space;
}

export function part_one(command_list: Array<Command>){
	let sp = generate_solution_space(command_list);
	let sum = 0;
	for (let r of Object.keys(sp)){
		sum += Number(r);
	}
	return sum;
}
console.log("PART ONE: ", part_one(COMMAND_LIST));

function invert_solution_space(sp: SolutionSpace){
	return pipe(
		Object.entries(sp)
		.map(([key, val]) => ([val.join(''), key])),
		$ => $.sort(([a_key],[b_key]) => a_key?.localeCompare(b_key ?? '') ?? 0),
		$ => Object.fromEntries($)
	);
}


/*

 888888ba                      dP      d888888P                     
 88    `8b                     88         88                        
a88aaaa8P' .d8888b. 88d888b. d8888P       88    dP  dP  dP .d8888b. 
 88        88'  `88 88'  `88   88         88    88  88  88 88'  `88 
 88        88.  .88 88         88         88    88.88b.88' 88.  .88 
 dP        `88888P8 dP         dP         dP    8888P Y8P  `88888P' 
                                                                    
# Part Two

## My Summary

The value can have 4 digits. Commands that would have 5 digits don't work.
Find all of the numbers that can be generated, and then find their sum.

## First Attempt

Basically the same as the first attempt for part one, but with a limit on the key instead of the chain length

### Submissions

#### 40091834

That was it! Woo!

*/

export function part_two(command_list: Array<Command>): number {
	const sp = generate_solution_space_with_limit(command_list, 4);
	let sum = 0;
	for (let r of Object.keys(sp)){
		sum += Number(r);
	}
	return sum;
}
console.log("PART TWO: ", part_two(COMMAND_LIST));

/**
 * Borrowing from first attempt because second attempt was hard coded number of steps. This is better for a result length limit
 */
export function generate_solution_space_with_limit(command_list: Array<Command>, digit_count_limit: number): SolutionSpace{
	const solution_space: SolutionSpace = {
		'0': [],
	};

	const space_key_queue = ['0'];
	let next_space_key: string | undefined;

	const ITERATION_LIMIT = 1_000_000; // arbitrarily large limit
	let iteration_count = 0;

	while ((next_space_key = space_key_queue.shift())){
		if (iteration_count++ > ITERATION_LIMIT) throw "AHHH!!! INIFINITE LOOP!!! (probably)";
		let chain_so_far = solution_space[next_space_key] ?? [];
		for (let command_candidate of command_list){
			let next_key = command_candidate.exec(next_space_key);
			
			if (next_key.length > digit_count_limit){ continue; }
			if (next_key in solution_space){ continue; }

			solution_space[next_key] = [...chain_so_far, command_candidate.toString()];
			space_key_queue.push(next_key);
		}
	}

	return solution_space;
}