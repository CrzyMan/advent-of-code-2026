/*

 888888ba                      dP       .88888.                    
 88    `8b                     88      d8'   `8b                   
a88aaaa8P' .d8888b. 88d888b. d8888P    88     88 88d888b. .d8888b. 
 88        88'  `88 88'  `88   88      88     88 88'  `88 88ooood8 
 88        88.  .88 88         88      Y8.   .8P 88    88 88.  ... 
 dP        `88888P8 dP         dP       `8888P'  dP    dP `88888P' 
                                                                   
                                                                   
# Part One

Given a seed phrase, a password starting position, and a password length, repeatedly expand the seed phrase till you can extract the password.

One iteration of expanding the seed phrase is done by taking a particular substring and appending it to the end of the seed.

For an `n`'th iteration, take the substring of length `n` starting with the `n`'th character (1-indexed).

## First thoughts

This feels pretty straight forward. An easy pattern to expand the seed until the length is >= password start + password length.

I'll try it and see how I get on. I also just checked, it's for sure 1-indexed.

Hah! It's appended in reverse. Easy fix.

## Submissions

### jbcdhvdfvbcdfnjb

That was it :)

*/

export function get_password_in_memory(seed: string, password_start: number, password_length: number): string {
	let iteration_count = 0;
	while (seed.length < password_start + password_length){
		seed += seed.slice(iteration_count, 1 + iteration_count*2).split('').reverse().join('');
		iteration_count++;
	}
	return seed.slice(password_start-1, password_start + password_length - 1);
}

/*

 888888ba                      dP      d888888P                     
 88    `8b                     88         88                        
a88aaaa8P' .d8888b. 88d888b. d8888P       88    dP  dP  dP .d8888b. 
 88        88'  `88 88'  `88   88         88    88  88  88 88'  `88 
 88        88.  .88 88         88         88    88.88b.88' 88.  .88 
 dP        `88888P8 dP         dP         dP    8888P Y8P  `88888P' 
                                                                    
                                                                    
# Part Two

... the other shoe has dropped!

Add 100_000_000_000_000 to the password start location.

## First thoughts

LOL, that's a peta-byte! XD Okay, so storing that in memory is out.

Even if I were to cut that in half, and then use one bit per character, it'd still be... (math)... 62.5 TB. That means this isn't a "data compression" issue, it's a "process" issue :)

I might be able to analyze *how* it grows, only keep track of that? If I can track the leading edge and the appending substring, then I could hold those in memory?

That triggered another thought, I bet that this is one of those things where I can calculate the character for any given index. Then I would just do that for each of the items in the password.

Yeah, I can take any given index and calculate where it was sourced from. Then I just keep doing that till the index is within the seed! Okay, that's the plan. Now to figure out how to do it! 

WOO! I'm getting excited! I freaking LOVE this kindof stuff!!!

Guide:

```
abcde
^    v
abcdea
 ^^   vv
abcdeacb
  ^^^   vvv
abcdeacbedc
   ^^^^    vvvv
abcdeacbedccaed
    ^^^^^      vvvvv
abcdeacbedccaedebcae
     ^^^^^^         vvvvvv
abcdeacbedccaedebcaecdebca
      ^^^^^^^             vvvvvvv
abcdeacbedccaedebcaecdebcaaccdebc
       ^^^^^^^^                  vvvvvvvv
abcdeacbedccaedebcaecdebcaaccdebcdeaccdeb
        ^^^^^^^^^                        vvvvvvvvv
abcdeacbedccaedebcaecdebcaaccdebcdeaccdebbedeaccde
         ^^^^^^^^^^                               vvvvvvvvvv
abcdeacbedccaedebcaecdebcaaccdebcdeaccdebbedeaccdeacbedeaccd
          ^^^^^^^^^^^                                       vvvvvvvvvvv
abcdeacbedccaedebcaecdebcaaccdebcdeaccdebbedeaccdeacbedeaccdceacbedeacc
│    │    │         │      password (60th letter, 8 long) ─┴┼─────┘
│    │    └────┬────┘                                       └────┬────┤
│    │  n'th Copy segment     Appended segments    n'th Paste segment │
│    └────────────────────────────────┴───────────────────────────────┤
└─────────────────────────────────┬───────────────────────────────────┘
                                Seed
```

constants to work with:
```
5 (seed length)
```

desired function input -> output
```
6 -> 1.

7 -> 3.
8 -> 2.

9 -> 5.
10-> 4.
11-> 3.

12-> 7 -> 3.
13-> 6 -> 1.
14-> 5.
15-> 4.

16 -> 9 -> 5.
17 -> 8 -> 2.
18 -> 7 -> 3.
19 -> 6 -> 1.
20 -> 5.

21 -> 11-> 3.
22 -> 10-> 4.
23 -> 9 -> 5.
24 -> 8 -> 2.
25 -> 7 -> 3.
26 -> 6 -> 1.

27 -> 13-> 6 -> 1.
28 -> 12-> 7 -> 3.
29 -> 11-> 3.
30 -> 10-> 4.
31 -> 9 -> 5.
32 -> 8 -> 2.
33 -> 7 -> 3.

34 -> 15-> 4.
35 -> 14-> 5.
36 -> 13-> 6 -> 1.
37 -> 12-> 7 -> 3.
38 -> 11-> 3.
39 -> 10-> 4.
40 -> 9 -> 5.
41 -> 8 -> 2.

42 -> 17 -> 8 -> 2.
43 -> 16 -> 9 -> 5.
44 -> 15-> 4.
45 -> 14-> 5.
46 -> 13-> 6 -> 1.
47 -> 12-> 7 -> 3.
48 -> 11-> 3.
49 -> 10-> 4.
50 -> 9 -> 5.

51 -> 19 -> 6 -> 1.
52 -> 18 -> 7 -> 3.
53 -> 17 -> 8 -> 2.
54 -> 16 -> 9 -> 5.
55 -> 15-> 4.
56 -> 14-> 5.
57 -> 13-> 6 -> 1.
58 -> 12-> 7 -> 3.
59 -> 11-> 3.
60 -> 10-> 4.

61 -> 21 -> 11-> 3.
62 -> 20 -> 5.
63 -> 19 -> 6 -> 1.
64 -> 18 -> 7 -> 3.
65 -> 17 -> 8 -> 2.
66 -> 16 -> 9 -> 5.
67 -> 15-> 4.
68 -> 14-> 5.
69 -> 13-> 6 -> 1.
70 -> 12-> 7 -> 3.
71 -> 11-> 3.
```

Couple of patterns right off the bat:
- length of appended segments grows geometrically (e.g. 1, 1 + 2, 1 + 2 + 3, 1 + 2 + 3 + 4, ...)
  - n  :  0, 1, 3, 6, 10, 15, 21
  - Δn :  +1 +2 +3 +4  +5  +6
  - ΔΔn:   +1 +1 +1  +1  +1
- "Copy segment" head position grows linearly. Literally `=n`, and its tail is `=2*n`
- The center of the "copy" and "paste" segments can be a known distance apart, and then you just map the offset from one to the other by "flipping" around the center

I bet there is a way to take a root or something to go from the "paste segment" to the "copy segment", and then you do some math to figure out the offset.

Gotta look up the equation for the sum of 1 to n... alright, it's not a geometric sequence... Wolfram Alpha -> `sum_(n=1)^n n = 1/2 n (n + 1)`. Yeah, that rings a bell. Been a while.

So, I could solve that for `n` and go from length to the number of rounds it took to get there. I'm not *feeling* that solution though.
```
l = 0.5n * (n + 1)
2l = n * (n + 1)
2l = n^2 + n + 0

internet is helping me remember math, this is a quadratic equation, I can use the quadratic formula to solve for the roots

n^2 + n + (-2)l = 0
a = 1, b = 1, c = -2l

n = (−b ± sqrt(b2 − 4ac))/2a
n = (-1 ± sqrt(2 - 4*1*(-2l)))/2*1
n = (-1 ± sqrt(2 + 8l)) / 2
```


Let's come at this from a different angle: Could I do this with writes to an index rather than just appending it to the string? Is that something I could reverse?

*the next day*

Okay, after sleeping on it, and drawing out a diagram, I'm seeing it more as a recursive/fibonacci-esque sequence.

It may be weird, but there may be a way to only generate the sequences that we need... hmmm...

I think that I'd rather just trace it all the way back to the beginning, though.

I'll calculate the values of that equation and see how it does

Went a bit and then realized `l` is the length of the augmented section.
So to convert the position to the augmented section number, I need to subtract the seed length.

n( 0) = 0.21...
---
n( 1) = 1.08...
---
n( 2) = 1.62...
n( 3) = 2.05...
---
n( 4) = 2.42...
n( 5) = 2.74...
n( 6) = 3.04...
---
n( 7) = 3.31...
n( 8) = 3.56...
n( 9) = 3.80...
n(10) = 4.03...
---
n(11) = 4.24...
n(12) = 4.45...
n(13) = 4.65...
n(14) = 4.84...
n(15) = 5.02...
---
n(16) = 5.20...
n(17) = 5.37...
...
n(20) = 5.86...
n(21) = 6.02...
---
n(22) = 6.17...
n(23) = 6.32...
...
n(27) = 6.88...
n(28) = 7.02...
---
n(29) = 7.15...
n(30) = 7.28...
...
n(35) = 7.90...
n(36) = 8.01...
---
n(37) = 8.13...
n(38) = 8.25...
...
n(44) = 8.91...
n(45) = 9.01...
---
n(46) = 9.12...
n(47) = 9.22...
...
n(54) = 9.92...
n(55) = 10.01...
---
n(56) = 10.11...
n(57) = 10.20...
...
```

hmmm. It's "off by one". I'd want to just take the floor or ceiling.

If I do `l = position - seed length => l = 6 - 5 = 1; n(1) = 1.08; floor(1.08) = 1`, I'd want the result to be 1, so I would floor `1.08`.

but `l = 7 - 5 = 2; n(2) = 1.61; floor(1.61) = 1` when I would want 2 out of it.

If I shift everything "up one" (subtract 1 from `l`), I could take the ceiling and it would be correct!

Which would also make sense given that the "position" is 1-indexed, whereas the equation would be 0-indexed.

```
l = (6 - 1) - 5 = 0; n(0) = 0.21; ceil(0.21) = 1 ✔
l = (7 - 1) - 5 = 1; n(1) = 1.08; ceil(1.08) = 2 ✔
```

SO, `n` is:
- the number of rounds that it took to get to this position
- the length of the copy & paste zones during that round

We can use `n` to calculate a reference length, and then find the difference between that and the position to get an offset in the "paste" zone.

That offset corresponds to the offset in the "copy" zone as well, and we can calculate the position of the "copy" zone with `n` as well.

Then repeat till the position we end up with is within the original seed.

## Submissions

### fdhvnjbbvfnjbcdh

That was it!

*/

function find_source_position(seed: string, position: number){
	// convert position to augmented region index
	const augmented_region_index = position - 1 - seed.length;
	// calculate which expansion round, `n`, would have finally made that index
	// Quadratic function on the polynomial you get when you solve the $\sum{n=1}^n n$ -> $0.5n(n+1)$
	const round_count = Math.ceil((-1 + Math.sqrt(2 + 8*augmented_region_index))/2);
	// calculate input position's offset from the end of the n'th expansion
	const length_after_round = (0.5*round_count*(round_count+1));
	const offset = (length_after_round - 1) - augmented_region_index;
	// calculate the starting position of the "copy" zone, and add the offset from before
	const copy_zone_position = round_count + offset;
	// return that number
	return copy_zone_position;
}

function find_original_source_position(seed: string, position: number){
	while (position > seed.length){
		position = find_source_position(seed, position);
	}
	return position;
}

export function find_password_with_math(seed: string, password_start: number, password_length: number): string {
	let result = "";
	for (let offset = 0; offset < password_length; offset++){
		result += seed.at(
			find_original_source_position(seed, password_start + offset) 
			- 1
		);
	}
	return result;
}

































