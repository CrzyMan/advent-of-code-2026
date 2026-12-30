export function pipe<A1, R>							(val: A1, func1: (arg: A1) => R): R;
export function pipe<A1, A2, R>						(val: A1, func1: (arg: A1) => A2, func2: (arg: A2) => R): R;
export function pipe<A1, A2, A3, R>					(val: A1, func1: (arg: A1) => A2, func2: (arg: A2) => A3, func3: (arg: A3) => R): R;
export function pipe<A1, A2, A3, A4, R>				(val: A1, func1: (arg: A1) => A2, func2: (arg: A2) => A3, func3: (arg: A3) => A4, func4: (arg: A4) => R): R;
export function pipe<A1, A2, A3, A4, A5, R>			(val: A1, func1: (arg: A1) => A2, func2: (arg: A2) => A3, func3: (arg: A3) => A4, func4: (arg: A4) => A5, func5: (arg: A5) => R): R;
export function pipe<A1, A2, A3, A4, A5, A6, R>		(val: A1, func1: (arg: A1) => A2, func2: (arg: A2) => A3, func3: (arg: A3) => A4, func4: (arg: A4) => A5, func5: (arg: A5) => A6, func6: (arg: A6) => R): R;
export function pipe<A1, A2, A3, A4, A5, A6, A7, R>	(val: A1, func1: (arg: A1) => A2, func2: (arg: A2) => A3, func3: (arg: A3) => A4, func4: (arg: A4) => A5, func5: (arg: A5) => A6, func6: (arg: A6) => A7, func7: (arg: A7) => R): R;
export function pipe(val: unknown, ...funcs: Array<(arg: unknown) => unknown>): unknown {
	let result = val;
	for (const func of funcs) {
		result = func(result);
	}
	return result;
}

export function maybe_execute(maybe_function: unknown, ...args: unknown[]){
	if (typeof(maybe_function) === 'function'){
		return maybe_function(...args)
	}
	return maybe_function;
}

export function match<T>(target: T, matcher_list: Array<[boolean | ((arg: T) => boolean), unknown]>): unknown {
	for (let [condition, result] of matcher_list){
		if (maybe_execute(condition, target)){
			return result;
		}
	}
}

/**
 * It's like reduce, but you start "one in".
 * 
 * The first call of the folder function passes the item in the `0` index as the `accumulator` and the item in the `1` index as the `next_item`.
 * 
 * Use `to_fold` if you want this function without mutating the existing data
 */
export function fold<T>(list: T[], folder: (accumulator: T | undefined, next_item: T | undefined, item_index: number, whole_list: T[]) => T): T {
	let idx = 0;
	let acc = list[idx];
	for (idx=1; idx < list.length; idx++){
		acc = folder(acc, list[idx], idx, list);
	}
	return acc as T;
}

/**
 * It's like reduce, but you start "one in". It clones the array you give it and then runs on that clone.
 * 
 * The first call of the folder function passes the item in the `0` index as the `accumulator` and the item in the `1` index as the `next_item`.
 */
export function to_fold<T>(list: T[], folder: (accumulator: T, next_item: T, item_index: number, whole_list: T[]) => T): T {
	list = structuredClone(list);
	let idx = 0;
	let acc = list[idx];
	for (idx=1; idx < list.length; idx++){
		acc = folder(acc as T, list[idx] as T, idx, list);
	}
	return acc as T;
}