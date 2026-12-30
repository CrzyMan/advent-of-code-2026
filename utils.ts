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