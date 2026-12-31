---
id: sum-of-natural-numbers
title: Sum of the First n Natural Numbers
summary: Pair the smallest number with the largest and the whole sum becomes one multiplication.
difficulty: easy
primary_category: math
tags: [sequences, arithmetic, sum]
estimated_minutes: 8
version: 1
renderer: "1.2"
---

:::concept
We want one quick way to find

$$
S = 1 + 2 + 3 + \dots + n
$$

Pair the first number with the last, the second with the second last, and so on. Moving inward, one number goes up by 1 while its partner goes down by 1, so **every pair has the same sum**, $n+1$.

There are $\dfrac{n}{2}$ pairs' worth of numbers, which gives

$$
S = \frac{n(n+1)}{2}
$$
:::

:::playground
Each half circle joins two numbers with the same total. Click one to see its pair, then slide $n$ up to 100.

::pairs{n="30"}
:::

:::example{title="Add the numbers from 1 to 100"}
The ends give $1 + 100 = 101$, and so does every pair inside them: $2 + 99$, $3 + 98$, and so on. There are $50$ pairs, so

$$
S = 50 \times 101 = 5050
$$

The formula agrees: $\dfrac{100 \times 101}{2} = 5050$.
:::

::::practice{type=numeric answer=210 id=sum-twenty}
What is $1 + 2 + \dots + 20$?

:::hint
How many pairs are there, and what does each add to?
:::
::::

::::practice{type=numeric answer=8 id=middle}
In the sum $1 + 2 + \dots + 15$, which number is left without a partner?

:::hint
It sits exactly halfway: $(n+1)/2$.
:::
::::

::::practice{type=choice id=odd-n}
For odd $n = 11$, which expression equals the sum?

- [ ] $5 \times 12$
- [x] $5 \times 12 + 6$
- [ ] $6 \times 12$
- [ ] $5 \times 11 + 6$

:::hint
Count the full pairs, then add the lonely middle.
:::
::::
