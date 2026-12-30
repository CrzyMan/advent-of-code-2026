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

import { match } from '../utils';

type EquationDefinition = {
	target: {token: string; };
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
			target: { token: `${token_base}_x` },
			sources: [],
			constant: x
		},
		{
			target: { token: `${token_base}_y` },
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
		{
			target: { token: `${token_base}_x` },
			sources: [{token: `${source_base}_x`, multiplier: -1}],
			constant: dx
		},
		{
			target: { token: `${token_base}_y` },
			sources: [{token: `${source_base}_y`, multiplier: -1}],
			constant: dy
		},
	];
}

/*
{T} is between {S1} and {S2} =>
	1*T_x + (-0.5)*S1_x + (-0.5)*S2_x = 0
	1*T_y + (-0.5)*S1_y + (-0.5)*S2_y = 0
*/
export function parse_BETWEEN_to_equation(line: string): Array<EquationDefinition> {
	const [token_base = "", rest = ""] = line.split(' is between ');
	const [source_1_base = "", source_2_base = ""] = rest.split(' and ');
	return [
		{
			target: { token: `${token_base}_x` },
			sources: [
				{token: `${source_1_base}_x`, multiplier: -0.5},
				{token: `${source_2_base}_x`, multiplier: -0.5},
			],
			constant: 0
		},
		{
			target: { token: `${token_base}_y` },
			sources: [
				{token: `${source_1_base}_y`, multiplier: -0.5},
				{token: `${source_2_base}_y`, multiplier: -0.5},
			],
			constant: 0
		},
	];
}

export function calculate_token_value(equation_map: Map<string, EquationDefinition>, current_token: string, depth = 0): number {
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

export function lines_to_equation_matrix_info(lines: string): Vector {
	let equation_map = new Map<string, EquationDefinition>();
	lines
		.split('\n')
		.map(l => l.trim())
		.filter(l => l)
		.map(line_to_equation_definitions)
		.flat()
		.forEach(eq => equation_map.set(eq.target.token, eq));
	let x = calculate_token_value(equation_map, 'SHOVEL_x');
	let y = calculate_token_value(equation_map, 'SHOVEL_y');

	return { x, y };
}