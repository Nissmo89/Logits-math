---
id: orthogonality-projections
title: Orthogonality and Projections
summary: Test whether vectors are perpendicular, project one vector onto another, and see why the leftover error is orthogonal.
difficulty: easy
primary_category: math
tags: [vectors, linear-algebra, orthogonality, projection]
estimated_minutes: 12
version: 1
renderer: "1.1"
track: Linear Algebra for Machine Learning
---

:::concept
Two vectors are **orthogonal** when their dot product is zero:

$$
a \cdot b = a_1 b_1 + a_2 b_2 = 0
$$

The **projection** of $b$ onto a nonzero vector $a$ is the point on the line through $a$ that is closest to $b$. It is some multiple $p = k\,a$:

$$
p = \frac{a \cdot b}{a \cdot a}\, a
$$

What is left over, $e = b - p$, is the **error**. It is orthogonal to $a$:

$$
a \cdot e = a \cdot b - k\,(a \cdot a) = 0
$$

So $b = p + e$ splits $b$ into a part along $a$ and a part at right angles to it. Least squares regression uses the same idea, projecting onto the space spanned by the features instead of a single line.
:::

:::playground
Drag the tip of $a$ or $b$, or type values. The dashed error always meets the line at a right angle. Try making $a \cdot b$ zero, then negative.

::projection{a="3 1" b="2 3"}
:::

:::example{title="Project b = (2, 3) onto a = (3, 1)"}
Take the two dot products:

$$
a \cdot b = 3\cdot2 + 1\cdot3 = 9, \qquad a \cdot a = 3^2 + 1^2 = 10
$$

So $k = 0.9$ and

$$
p = 0.9\,(3, 1) = (2.7,\ 0.9)
$$

The error is $e = b - p = (-0.7,\ 2.1)$. Check it: $a \cdot e = 3(-0.7) + 1(2.1) = 0$.
:::

::::practice{type=choice id=orthogonal}
Which vector is orthogonal to $(3, -2)$?

- [ ] $(3, 2)$
- [x] $(2, 3)$
- [ ] $(-3, 2)$
- [ ] $(2, -3)$

:::hint
Compute each dot product and look for zero.
:::
::::

::::practice{type=numeric answer=3 id=coefficient}
Find $k$ so that $p = k\,a$ is the projection of $b = (4, 2)$ onto $a = (1, 1)$.

:::hint
$k = (a \cdot b) / (a \cdot a)$.
:::
::::

::::practice{type=numeric answer=4 id=error}
Project $b = (3, 4)$ onto $a = (5, 0)$. What is the length of the error $e$?

:::hint
The line through $a$ is the x-axis. Which part of $b$ does it keep?
:::
::::

:::further
- [3Blue1Brown: Dot products and duality](https://www.3blue1brown.com/lessons/dot-products) Why the dot product and projection are the same picture.
:::
