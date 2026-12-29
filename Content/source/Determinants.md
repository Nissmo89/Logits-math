---
id: determinants
title: Determinants
summary: Read a 2x2 determinant as signed area, compute it quickly, and spot when a matrix cannot be inverted.
difficulty: easy
primary_category: math
tags: [matrices, linear-algebra, determinant]
estimated_minutes: 8
version: 1
renderer: "1.1"
track: Linear Algebra for Machine Learning
---

:::concept
The determinant of a $2\times2$ matrix is one number:

$$
\det\begin{pmatrix}a & b\\ c & d\end{pmatrix} = ad - bc
$$

Its size is the **area** of the parallelogram spanned by the two columns. Its sign gives the
**orientation**: positive if the second column is counterclockwise from the first, negative if clockwise.

- $\det A = 0$ means the columns lie on one line, so $A$ has no inverse.
- $\det(AB) = \det A \cdot \det B$
:::

:::playground
Drag **u** and **v**, the columns of the matrix. Line them up and watch the area vanish, then cross over.

```kg
params:
  - {name: ux, value: 3,  min: -4, max: 4, round: 0.5}
  - {name: uy, value: 1,  min: -4, max: 4, round: 0.5}
  - {name: vx, value: 1,  min: -4, max: 4, round: 0.5}
  - {name: vy, value: 3,  min: -4, max: 4, round: 0.5}
calcs:
  sx: (params.ux + params.vx)
  sy: (params.uy + params.vy)
  det: (params.ux * params.vy - params.uy * params.vx)
  area: (abs(params.ux * params.vy - params.uy * params.vx))
layout:
  OneGraph:
    graph:
      xAxis: {min: -8, max: 8, title: x}
      yAxis: {min: -8, max: 8, title: y}
      objects:
        - Segment: {a: [params.ux, params.uy], b: [calcs.sx, calcs.sy], color: grey, lineStyle: dashed}
        - Segment: {a: [params.vx, params.vy], b: [calcs.sx, calcs.sy], color: grey, lineStyle: dashed}
        - Arrow: {begin: [0, 0], end: [params.ux, params.uy], color: blue}
        - Arrow: {begin: [0, 0], end: [params.vx, params.vy], color: orange}
        - Point: {coordinates: [params.ux, params.uy], color: blue, drag: [{horizontal: ux}, {vertical: uy}]}
        - Point: {coordinates: [params.vx, params.vy], color: orange, drag: [{horizontal: vx}, {vertical: vy}]}
```

::readout{label="det" value="det" digits=2}
::readout{label="area" value="area" digits=2}
:::

:::example{title="Find the determinant of the matrix with rows (3, 1) and (2, 4)"}
$$
\det\begin{pmatrix}3 & 1\\ 2 & 4\end{pmatrix} = 3\cdot4 - 1\cdot2 = 10
$$

The columns span a parallelogram of area $10$, and the positive sign means orientation is kept.
:::

::::practice{type=numeric answer=14 id=compute}
Compute $\det\begin{pmatrix}5 & 2\\ 3 & 4\end{pmatrix}$.

:::hint
Main diagonal product minus the other diagonal product.
:::
::::

::::practice{type=numeric answer=4 id=singular}
For which $k$ does $\begin{pmatrix}k & 6\\ 2 & 3\end{pmatrix}$ have no inverse?

:::hint
Set the determinant to zero and solve for $k$.
:::
::::

::::practice{type=choice id=product}
If $\det A = 3$ and $\det B = -2$, what is $\det(AB)$?

- [ ] $1$
- [ ] $5$
- [x] $-6$
- [ ] $6$

:::hint
Determinants multiply.
:::
::::

:::further
- [3Blue1Brown: The determinant](https://www.3blue1brown.com/lessons/determinant) The area-scaling picture, animated.
:::
