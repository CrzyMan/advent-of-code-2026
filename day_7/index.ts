/*

 888888ba                      dP       .88888.                    
 88    `8b                     88      d8'   `8b                   
a88aaaa8P' .d8888b. 88d888b. d8888P    88     88 88d888b. .d8888b. 
 88        88'  `88 88'  `88   88      88     88 88'  `88 88ooood8 
 88        88.  .88 88         88      Y8.   .8P 88    88 88.  ... 
 dP        `88888P8 dP         dP       `8888P'  dP    dP `88888P' 
                                                                   
                                                                   
# Part One

There are a series of relationships, each taking one of the following forms:

```
// Difference from origin
{target} is at {x},{y}

// Difference from a source
{target} is {dx},{dy} from {source}

// Average of two sources
{target} is between {source_1} and {source_2}
```

Targets and sources are labeled with capital letters.

One of the targets is "SHOVEL", and we need to calculate it's location.

## First thoughts

My first thought it to parse each line into a dependency chain, and keep a reference to the one for the shovel.

Once I've completed the graph, I could traverse it, and calculate each node's value recursively.

## Second thought

Do I *reeeealy* want to do linear algebra again? I mean, it's *just* a series of equations, right?

I think that it could be done... I just need to remember how to do it XD 

If I'm remembering this correctly, I think it would be easier to assemble as well.

```
{T} is at {x},{y} =>
	1*T_x = x
	1*T_y = y

{T} is {dx},{dy} from {S} =>
	T_x = S_x + dx => 1*T_x + (-1)*S_x = dx
	T_y = S_y + dy => 1*T_y + (-1)*S_y = dy

{T} is between {S1} and {S2} =>
	T_x = (S1_x + S2_x)/2 => 1*T_x - 0.5*(S1_x + S2_x) = 0 => 1*T_x + (-0.5)*S1_x + (-0.5)*S2_x = 0
	T_y = (S1_y + S2_y)/2 => 1*T_y - 0.5*(S1_y + S2_y) = 0 => 1*T_y + (-0.5)*S1_y + (-0.5)*S2_y = 0
```

Okay, there is a "mathjs" library I want to play with for this. We'll see how it goes :)

From: https://www.geeksforgeeks.org/maths/solve-systems-of-equations-using-matrices/

Matrix Form:
```
A=[[3,2],[1,−1]]
B=[[x],[y]]
C=[[6],[4]]
```
such that $A\timesB = C$

Compute $B = A^{-1}\timesC$

### Phase 1

I can go through and parse the tokens out of each line to get the `B` matrix.

Hmmm... I may not be able to do this is it doesn't have the write number of equations

Either way, I still need a way to parse a line into:
- target (multiplier always 1)
- sources and their multipliers
- constant the equation should equal

After thinking about it some more, recursively rendering SHOVEL's location sounds more "approachable".

Yeah... that just worked in the best kind of underwhelming way 

## Submissions

### 16372,16681

That was it :)

*/

import { fold, match, pipe, to_fold } from '../utils';

type EquationDefinition = {
	target: {token: string; multiplier: number;};
	sources: Array<{ token: string; multiplier: number; }>;
	constant: number;
}

type Vector = {
	x: number;
	y: number;
}

export function line_to_equation_definitions(line: string): Array<EquationDefinition> {
	return (match(line, [
		[$ => line.includes('at'), parse_AT_to_equation],
		[$ => line.includes('from'), parse_FROM_to_equation],
		[$ => line.includes('between'), parse_BETWEEN_to_equation]
	]) as Function)(line);
}

/*
{T} is at {x},{y} =>
	1*T_x = x
	1*T_y = y
*/
export function parse_AT_to_equation(line: string): Array<EquationDefinition> {
	const [token_base = "", position = ""] = line.split(' is at ');
	const [x = NaN, y = NaN] = position.split(',').map(Number);
	return [
		{
			target: { token: `${token_base}_x`, multiplier: 1 },
			sources: [],
			constant: x
		},
		{
			target: { token: `${token_base}_y`, multiplier: 1 },
			sources: [],
			constant: y
		},
	];
}

/*
{T} is {dx},{dy} from {S} =>
	1*T_x + (-1)*S_x = dx
	1*T_y + (-1)*S_y = dy
*/
export function parse_FROM_to_equation(line: string): Array<EquationDefinition> {
	const [token_base = "", rest = ""] = line.split(' is ');
	const [delta = "", source_base = ""] = rest.split(' from ');
	const [dx = NaN, dy = NaN] = delta.split(',').map(Number);
	return [
		// Main target equation
		{
			target: { token: `${token_base}_x`, multiplier: 1 },
			sources: [{token: `${source_base}_x`, multiplier: -1}],
			constant: dx
		},
		{
			target: { token: `${token_base}_y`, multiplier: 1 },
			sources: [{token: `${source_base}_y`, multiplier: -1}],
			constant: dy
		},

		// Extra source equations in case they aren't a target elsewhere
		{
			target: {token: `${source_base}_x`, multiplier: -1},
			sources: [{ token: `${token_base}_x`, multiplier: 1 }],
			constant: dx
		},
		{
			target: {token: `${source_base}_y`, multiplier: -1},
			sources: [{ token: `${token_base}_y`, multiplier: 1 }],
			constant: dy
		},
	];
}

/*
{T} is between {A} and {B} =>
	1*T_x + (-0.5)*A_x + (-0.5)*B_x = 0
	1*T_y + (-0.5)*A_y + (-0.5)*B_y = 0

*/
export function parse_BETWEEN_to_equation(line: string): Array<EquationDefinition> {
	const [token_base = "", rest = ""] = line.split(' is between ');
	const [source_1_base = "", source_2_base = ""] = rest.split(' and ');
	return [
		// Main target equation
		{
			target: { token: `${token_base}_x`, multiplier: 2 },
			sources: [
				{token: `${source_1_base}_x`, multiplier: -1},
				{token: `${source_2_base}_x`, multiplier: -1},
			],
			constant: 0
		},
		{
			target: { token: `${token_base}_y`, multiplier: 2 },
			sources: [
				{token: `${source_1_base}_y`, multiplier: -1},
				{token: `${source_2_base}_y`, multiplier: -1},
			],
			constant: 0
		},

		// Extra source equations in case they aren't a target elsewhere
		{
			target: {token: `${source_1_base}_x`, multiplier: -1},
			sources: [
				{ token: `${token_base}_x`, multiplier: 2 },
				{token: `${source_2_base}_x`, multiplier: -1},
			],
			constant: 0
		},
		{
			target: {token: `${source_1_base}_y`, multiplier: -1},
			sources: [
				{ token: `${token_base}_y`, multiplier: 2 },
				{token: `${source_2_base}_y`, multiplier: -1},
			],
			constant: 0
		},

		// Extra source equations in case they aren't a target elsewhere
		{
			target: {token: `${source_2_base}_x`, multiplier: -1},
			sources: [
				{token: `${source_1_base}_x`, multiplier: -1},
				{ token: `${token_base}_x`, multiplier: 2 },
			],
			constant: 0
		},
		{
			target: {token: `${source_2_base}_y`, multiplier: -1},
			sources: [
				{token: `${source_1_base}_y`, multiplier: -1},
				{ token: `${token_base}_y`, multiplier: 2 },
			],
			constant: 0
		},
	];
}

export function calculate_token_value(equation_map: Map<string, EquationDefinition>, current_token: string, depth = 0): number {
	let indent_prefix = Array(depth).fill('  ').join('');
	// console.log(`${indent_prefix}Calculating token "${current_token}"`);
	// result = constant - SUM_sources(calculate_token_value(source) * multiplier)
	const current_equation = equation_map.get(current_token);
	if (!current_equation) {
		return 0;
	}

	let result = current_equation.constant;
	for (let source of current_equation.sources){
		let val = calculate_token_value(equation_map, source.token, depth+1);
		result -= val*source.multiplier;
	}
	
	return result
}

// HAH!, I had a feeling they'd ask for another token and that I'd need to pass it in
export function calculate_token_value_from_lines(lines: string, token: string): Vector {
	let equation_map = new Map<string, EquationDefinition>();
	lines
		.split('\n')
		.map(l => l.trim())
		.filter(l => l)
		.map(line_to_equation_definitions)
		.flat()
		.forEach(eq => equation_map.set(eq.target.token, eq));
	let x = calculate_token_value(equation_map, `${token}_x`);
	let y = calculate_token_value(equation_map, `${token}_y`);

	return { x, y };
}

/*

 888888ba                      dP      d888888P                     
 88    `8b                     88         88                        
a88aaaa8P' .d8888b. 88d888b. d8888P       88    dP  dP  dP .d8888b. 
 88        88'  `88 88'  `88   88         88    88  88  88 88'  `88 
 88        88.  .88 88         88         88    88.88b.88' 88.  .88 
 dP        `88888P8 dP         dP         dP    8888P Y8P  `88888P' 
                                                                    
                                                                    
Part Two

Where is the "X"?

I should be able to just plug that in.

... It's saying 0,0 and that isn't correct... Ah, looking at the actual input, it defines it as equal to another token....

wait... would that have been handled by the linear algebra?!?!?

... there's only **one** way to know... :cry:

again from earlier
From: https://www.geeksforgeeks.org/maths/solve-systems-of-equations-using-matrices/

Matrix Form:
```
A=[[3,2],[1,−1]]
B=[[x],[y]]
C=[[6],[4]]
```
such that $A\timesB = C$

Compute $B = A^{-1}\timesC$

... still not working...
I'll chase this down manually

```
X is between WPFVPJ and WQRH
```
Can't find values for any of those

```
X is between WPFVPJ and WQRH
BBPB is between WPFVPJ and WQRH
```
So X = BBPB

```
NMFVVF is -31,+179 from BBPB
```

OOOOH okay it found NMFVVF at -31,179.... wait.... tell me it aint so... I'll go check 0,0

phew... okay, it's not 0,0. Let's keep going

```
X is between WPFVPJ and WQRH
BBPB is between WPFVPJ and WQRH
NMFVVF is -31,+179 from BBPB
NMFVVF is -31,+179 from HQTN
JR is +59,+40 from HQTN
HNMW is -134,-66 from JR
HNMW is between CTBGHR and FR
```

X = BBPB
BBPB = HQTN

To the subreddit to see what the heck is going on!

Ah, yeah, the whole thing where I need to combine equations... I think I can do that...
*/

import * as math from 'mathjs';

export function merge_equations(equation_list: Array<EquationDefinition>): EquationDefinition {
	return to_fold(equation_list, (acc, eq) => {
		acc.target.multiplier += eq.target.multiplier;
		acc.constant += eq.constant;
		for (let eq_source of eq.sources){
			let acc_source = acc.sources.find(s => s.token === eq_source.token);
			if (acc_source){
				acc_source.multiplier += eq_source.multiplier;
				continue;
			}
			acc.sources.push(eq_source);
		}
		return acc;
	});
}

export function calculate_token_value_from_lines_with_linear_algebra(lines: string, token: string): Vector {
	console.log("creating equations");
	let equations = lines
		.split('\n')
		.map(l => l.trim())
		.filter(l => l)
		.map(line_to_equation_definitions)
		.flat();
	
	let target_equation_lists_map = Object.groupBy(equations, (eq) => eq.target.token);

	let combined_equations_list = Object.values(target_equation_lists_map)
		.filter(l => l !== undefined)
		.map(merge_equations);

	let size = combined_equations_list.length;

	let token_list = [...new Set(combined_equations_list
		.map(e => [e.target.token, ...e.sources.map(s => s.token)])
		.flat()).values()];

	let A_array = Array(size).fill(0).map(() => Array(size).fill(0).map(() => 0));
	let C_array = Array(size).fill(0).map(() => [0]);
	
	console.log("filling matrices");
	combined_equations_list.forEach((equation, target_idx) => {
		// @ts-expect-error it's fine, chill
		A_array[target_idx][target_idx] = equation.target.multiplier;
		// @ts-expect-error it's fine, chill
		C_array[target_idx][0] = equation.constant;
		for (let source of equation.sources){
			let source_idx = token_list.indexOf(source.token);
			if (source_idx === -1){
				// continue;
				throw `Couldn't find token "${equation.target.token}" `
			}
			// @ts-expect-error it's fine, chill
			A_array[target_idx][source_idx] = source.multiplier;
		}
	})

	if (A_array.length <= 20){
		console.table(combined_equations_list);
		console.log(token_list);
		console.table(A_array);
		console.table(C_array);
	}

	console.log("creating matrices");
	let A_matrix = math.matrix(A_array);
	console.log(`  > A${A_matrix.size()}`)
	let C_matrix = math.matrix(C_array);
	console.log(`  > C${C_matrix.size()}`)

	console.log("calculating inverse of A");
	let A_prime = math.inv(A_matrix);
	
	console.log("calculating answer")
	let B_matrix = math.multiply(A_prime, C_matrix);

	console.log("converting answer to object");
	let token_values = pipe(
		B_matrix
		.toArray()
		.flat()
		.map((val, idx) => [token_list[idx], val]),
		Object.fromEntries
	);



	return { x: token_values[`${token}_x`], y: token_values[`${token}_y`] };
}