import ids_string from './puzzle_input.txt';
const id_list = ids_string
	.split('\n')
	.map(Number)

// Get the 3 most common ids, then multiply them together

const PERFORMANCE_CHECK_ITERATIONS = 0;

export function attempt_1(id_list: Array<number>): number {
	const count_map = new Map<number, number>();
	for (let id of id_list){
		const new_count = (count_map.get(id) ?? 0) + 1;
		count_map.set(id, new_count);
	}

	const id_list_descending_count = [...count_map.entries()]
		.sort(([,left_count], [,right_count]) => right_count - left_count)
		.map(([id]) => id);

	// @ts-expect-error shhhhhh it'll have at least 3 elements, I promise
	return id_list_descending_count[0] * id_list_descending_count[1] * id_list_descending_count[2];
}

console.log('Attempt 1: ', attempt_1(id_list));
let start, end;
start = performance.now();
for (let iter = 0; iter < PERFORMANCE_CHECK_ITERATIONS; iter++){
	attempt_1(id_list);
}
end  = performance.now();
console.log(`Attempt 1 Time: ${end - start}ms`); // ~567ms @ 10k iters

const PAIR_ID = 0, PAIR_COUNT = 1;
type Pair = [number, number];
function maybe_insert_pair(pair: Pair, top_pair_list: Pair[]){
	for (let top_pair_idx = 0; top_pair_idx < top_pair_list.length; top_pair_idx++){
		// @ts-expect-error
		if (top_pair_list[top_pair_idx][PAIR_COUNT] <= pair[PAIR_COUNT]){
			top_pair_list.splice(top_pair_idx,0,pair);
			// I'm hacking, don't worry about it
			top_pair_list.length = 3;
			return;
		}
		
	}
}

export function attempt_2(id_list: Array<number>): number {
	const id_list_grouped_by_id = id_list.toSorted();

	const top_id_count_pairs: Array<[number, number]> = [[-1, -Infinity], [-1, -Infinity], [-1, -Infinity]];

	let idx = 0;
	let current_id = id_list_grouped_by_id[idx] as number;
	let current_id_count = 1;

	while (idx++ < id_list_grouped_by_id.length){
		const next_id = id_list_grouped_by_id[idx] as number;
		if (next_id === current_id){
			current_id_count++;
			continue;
		}

		maybe_insert_pair([current_id, current_id_count], top_id_count_pairs);

		current_id = next_id;
		current_id_count = 1;
	}

	return top_id_count_pairs
		.map(([id]) => id)
		.reduce((product, id) => product * id, 1);
}

console.log('Attempt 2: ', attempt_2(id_list));

start = performance.now();
for (let iter = 0; iter < PERFORMANCE_CHECK_ITERATIONS; iter++){
	attempt_2(id_list);
}
end  = performance.now();
console.log(`Attempt 2 Time: ${end - start}ms`); // ~760ms @ 10k iters

/** 
 * That makes sense. Attempt 1 feels a little naive, but I think that's just because it's SUPER straight forward and isn't doing much extra work.
 * Attempt 2 is more interesting, but is just doing so much more work. Sorting the array at the beginning, sweeping over a smaller, fixed size array a BUNCH. So, it's a bad abstraction of the optimization I would do if I were just tracking a singular id with the most.
 * For attempt 1, I technically don't have to sort the *entire* set of entries. I just need the top 3, which I could do by 3 rounds/sweeps of bubble sort.
 */

export function attempt_3(id_list: Array<number>): number {
	const count_map = new Map<number, number>();
	for (let id of id_list){
		const new_count = (count_map.get(id) ?? 0) + 1;
		count_map.set(id, new_count);
	}

	const id_count_pair_list = [...count_map.entries()];
	for (let sweeps of [1,2,3]){
		for (let idx = 0; idx < id_count_pair_list.length - 1; idx++){
			const left = id_count_pair_list[idx] as Pair;
			const right = id_count_pair_list[idx+1] as Pair;
			if (left[PAIR_COUNT] > right[PAIR_COUNT]){
				id_count_pair_list[idx] = right;
				id_count_pair_list[idx+1] = left;
			}
		}
	}

	// @ts-expect-error shhhhhh it'll have at least 3 elements, I promise
	return id_count_pair_list.at(-1)[PAIR_ID] * id_count_pair_list.at(-2)[PAIR_ID] * id_count_pair_list.at(-3)[PAIR_ID]
}

console.log('Attempt 3: ', attempt_3(id_list));

start = performance.now();
for (let iter = 0; iter < PERFORMANCE_CHECK_ITERATIONS; iter++){
	attempt_3(id_list);
}
end  = performance.now();
console.log(`Attempt 3 Time: ${end - start}ms`); // ~377ms @ 10k iters

// ooooh, alright, 567ms -> 377ms, that's down to 66%! 1/3 better?
// now... what about Objects vs Maps? I think Maps are better now.

export function attempt_4(id_list: Array<number>): number {
	const count_map: {[id: number]: number} = {};
	for (let id of id_list){
		count_map[id] = (count_map[id] ?? 0) + 1;
	}

	const id_count_pair_list = Object.entries(count_map);
	for (let sweeps of [1,2,3]){
		for (let idx = 0; idx < id_count_pair_list.length - 1; idx++){
			const left = id_count_pair_list[idx] as [string, number];
			const right = id_count_pair_list[idx+1] as [string, number];
			if (left[PAIR_COUNT] > right[PAIR_COUNT]){
				id_count_pair_list[idx] = right;
				id_count_pair_list[idx+1] = left;
			}
		}
	}

	// @ts-expect-error shhhhhh it'll have at least 3 elements, I promise
	return Number(id_count_pair_list.at(-1)[PAIR_ID]) * Number(id_count_pair_list.at(-2)[PAIR_ID]) * Number(id_count_pair_list.at(-3)[PAIR_ID]);
}

const id_string_list = ids_string.split('\n');
console.log('Attempt 4: ', attempt_4(id_list));

start = performance.now();
for (let iter = 0; iter < PERFORMANCE_CHECK_ITERATIONS; iter++){
	attempt_4(id_list);
}
end  = performance.now();
console.log(`Attempt 4 Time: ${end - start}ms`); // ~466ms @ 10k iters

// Yep, a bit slower

// Okay, now part two. Get the lower ones.
// Run it in reverse
// BAH! First attempt was wrong
// Okay, okay, I got overzealous. Just "bubble up" the smallest one. Same idea but `<` instead of `>`
export function part_2(id_list: Array<number>): number {
	const count_map = new Map<number, number>();
	for (let id of id_list){
		const new_count = (count_map.get(id) ?? 0) + 1;
		count_map.set(id, new_count);
	}

	const id_count_pair_list = [...count_map.entries()];
	for (let sweeps of [1,2,3]){
		for (let idx = 0; idx < id_count_pair_list.length - 1; idx++){
			const left = id_count_pair_list[idx] as Pair;
			const right = id_count_pair_list[idx+1] as Pair;
			if (left[PAIR_COUNT] < right[PAIR_COUNT]){
				id_count_pair_list[idx] = right;
				id_count_pair_list[idx+1] = left;
			}
		}
	}

	// @ts-expect-error shhhhhh it'll have at least 3 elements, I promise
	return id_count_pair_list.at(-1)[PAIR_ID] * id_count_pair_list.at(-2)[PAIR_ID] * id_count_pair_list.at(-3)[PAIR_ID]
}

console.log(`Part 2: `, part_2(id_list));