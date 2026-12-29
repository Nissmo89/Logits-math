---
id: matrix-inverse
title: Inverse of a Matrix
summary: Invert a 2x2 matrix with the determinant formula, check the result, and recognise matrices that have no inverse.
difficulty: easy
primary_category: math
tags: [matrices, linear-algebra, inverse]
estimated_minutes: 10
version: 1
renderer: "1.1"
track: Linear Algebra for Machine Learning
---

:::concept
The inverse $A^{-1}$ undoes $A$. Multiplying them in either order gives the identity:

$$
A A^{-1} = A^{-1} A = I
$$

For a $2\times2$ matrix, swap the diagonal, negate the other two entries, and divide by the determinant:

$$
\begin{pmatrix}a & b\\ c & d\end{pmatrix}^{-1} = \frac{1}{ad-bc}\begin{pmatrix}d & -b\\ -c & a\end{pmatrix}
$$

If $ad - bc = 0$, the matrix is **singular** and has no inverse.
:::

:::playground
Edit A, then apply A⁻¹. The dashed square is where A⁻¹ sends the unit square; as det → 0 it blows up. Try the rows (2, 1) and (4, 2): the plane collapses to a line and there is no way back.

::transform{a="2 1; 1 1"}
:::

:::example{title="Invert the matrix with rows (4, 7) and (2, 6)"}
First the determinant: $4\cdot6 - 7\cdot2 = 10$. It is not zero, so the inverse exists.

$$
A^{-1} = \frac{1}{10}\begin{pmatrix}6 & -7\\ -2 & 4\end{pmatrix} = \begin{pmatrix}0.6 & -0.7\\ -0.2 & 0.4\end{pmatrix}
$$

Check the top-left entry of $AA^{-1}$: $4(0.6) + 7(-0.2) = 1$.
:::

::::practice{type=choice id=invert}
What is the inverse of $\begin{pmatrix}3 & 1\\ 5 & 2\end{pmatrix}$?

- [ ] $\begin{pmatrix}3 & -1\\ -5 & 2\end{pmatrix}$
- [x] $\begin{pmatrix}2 & -1\\ -5 & 3\end{pmatrix}$
- [ ] $\begin{pmatrix}2 & 1\\ 5 & 3\end{pmatrix}$
- [ ] $\begin{pmatrix}-2 & 1\\ 5 & -3\end{pmatrix}$

:::hint
Swap the diagonal entries, negate the other two, then divide by the determinant.
:::
::::

::::practice{type=numeric answer=-1.5 id=entry}
Find the entry in row 2, column 1 of the inverse of $\begin{pmatrix}4 & 2\\ 3 & 2\end{pmatrix}$.

:::hint
The determinant is $2$. The entry is $-c$ divided by it.
:::
::::

::::practice{type=choice id=singular}
Which matrix has no inverse?

- [ ] $\begin{pmatrix}1 & 0\\ 0 & 1\end{pmatrix}$
- [ ] $\begin{pmatrix}2 & 1\\ 1 & 1\end{pmatrix}$
- [x] $\begin{pmatrix}2 & 4\\ 3 & 6\end{pmatrix}$
- [ ] $\begin{pmatrix}0 & 1\\ 1 & 0\end{pmatrix}$

:::hint
Look for a determinant of zero.
:::
::::

:::further
- [3Blue1Brown: Inverse matrices, column space and null space](https://www.3blue1brown.com/lessons/inverse-matrices) What inverting means as a transformation.
:::
