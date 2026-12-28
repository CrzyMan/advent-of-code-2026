import type { Command, SolutionSpace } from './index';
import { generate_solution_space, part_one, COMMAND_LIST, run_chain, part_two } from './index';

import { describe, expect, it } from 'bun:test';

const test_command_list: Array<Command> = [
	{
		key: '9',
		toString(){return `[${this.key}]`},
		exec(a){
			if (a === '0') return '9';
			return a + '9';
		}
	},
	{
		key: '*9',
		toString(){return `[${this.key}]`},
		exec(a){
			let result = Number(a) * 9;
			return `${result}`;
		}
	},
	{
		key: '/2',
		toString(){return `[${this.key}]`},
		exec(a){
			let result = Math.floor(Number(a) / 2);
			return `${result}`;
		}
	},
	{
		key: '1->9',
		toString(){return `[${this.key}]`},
		exec(a){
			return a.replaceAll('1','9');
		}
	},
	{
		key: 'oct',
		toString(){return `[${this.key}]`},
		exec(a){
			return Number(a).toString(8);
		}
	},
	{
		key: 'bksp',
		toString(){return `[${this.key}]`},
		exec(a){
			let result = a.slice(0,-1)
			if (result === '') return "0";
			return result;
		}
	},
];

const part_one_solution_space: SolutionSpace = {
	'0': [],
	'1': ['[9]','[oct]','[bksp]'],
	'2': ['[9]','[/2]','[/2]'],
	'4': ['[9]','[/2]'],
	'5': ['[9]','[oct]','[/2]'],
	'8': ['[9]','[*9]','[bksp]'],
	'9': ['[9]'],
	'11': ['[9]','[oct]'],
	'13': ['[9]','[oct]','[oct]'],
	'36': ['[9]','[/2]','[*9]'],
	'40': ['[9]','[*9]','[/2]'],
	'49': ['[9]','[9]','[/2]'],
	'81': ['[9]','[*9]'],
	'89': ['[9]','[*9]','[1->9]'],
	'99': ['[9]','[9]'],
	'119': ['[9]','[oct]','[9]'],
	'121': ['[9]','[*9]','[oct]'],
	'143': ['[9]','[9]','[oct]'],
	'729': ['[9]','[*9]','[*9]'],
	'819': ['[9]','[*9]','[9]'],
	'891': ['[9]','[9]','[*9]'],
	'999': ['[9]','[9]','[9]'],
};
const part_one_solution_sum = 4268;
const part_two_solution_sum = 35332647;

describe('solution space generation', () => {
	it('should match part one example', () => {
		/*
		This is failing because it's not using 'bksp' at all... why?...
		Oh, `.substring(start, end)` doesn't do -1 like `slice` does... sheesh. Switching over to `.slice(0,-1)` instead
		nooooow it's passing
		*/

		const sp = generate_solution_space(test_command_list);
		const sum_guess = part_one(test_command_list);

		expect(Object.keys(sp)).toEqual(Object.keys(part_one_solution_space));
		expect(sum_guess).toBe(part_one_solution_sum);
	});

	it('should match part two example', () => {
		expect(part_two(test_command_list)).toBe(part_two_solution_sum);
	});
});

