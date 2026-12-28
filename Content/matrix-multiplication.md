---
id: matrix-multiplication
title: Matrix Multiplication
summary: Multiply matrices row by column, see the product as one transformation applied after another, and check that order matters.
difficulty: easy
primary_category: math
tags: [matrices, linear-algebra, matrix-multiplication]
estimated_minutes: 10
version: 1
track: Linear Algebra for Machine Learning
---


:::concept
Entry $(i,j)$ of $AB$ is the dot product of **row $i$ of $A$** with **column $j$ of $B$**.

$$
(AB)_{ij} = \sum_{k=1}^{n} a_{ik}\,b_{kj}
$$

The inner sizes must match, and the outer sizes give the shape of the result.

$$
\underset{m\times n}{A}\;\underset{n\times p}{B} = \underset{m\times p}{C}
$$

Column $j$ of $AB$ is $A$ applied to column $j$ of $B$. So $AB$ means: apply $B$ first, then $A$.
In general $AB \neq BA$.
:::

:::playground
Here $A = \begin{pmatrix}1 & 1\\ 0 & 1\end{pmatrix}$ is a fixed shear. Drag **b1** and **b2**, the columns of $B$.
The green and red arrows are **Ab1** and **Ab2**, the columns of $AB$. Compare $AB$ with $BA$ below.

```kg
params:
  - {name: px, value: 2,  min: -2.5, max: 2.5, round: 0.5}
  - {name: py, value: 1,  min: -2.5, max: 2.5, round: 0.5}
  - {name: qx, value: -1, min: -2.5, max: 2.5, round: 0.5}
  - {name: qy, value: 2,  min: -2.5, max: 2.5, round: 0.5}
calcs:
  c11: (params.px + params.py)
  c12: (params.qx + params.qy)
  c21: (params.py)
  c22: (params.qy)
  d11: (params.px)
  d12: (params.px + params.qx)
  d21: (params.py)
  d22: (params.py + params.qy)
layout:
  OneGraph:
    graph:
      xAxis: {min: -5, max: 5, title: x}
      yAxis: {min: -5, max: 5, title: y}
      objects:
        - Segment: {a: [params.px, params.py], b: [calcs.c11, calcs.c21], color: grey, lineStyle: dashed}
        - Segment: {a: [params.qx, params.qy], b: [calcs.c12, calcs.c22], color: grey, lineStyle: dashed}
        - Arrow: {begin: [0, 0], end: [calcs.c11, calcs.c21], color: green}
        - Arrow: {begin: [0, 0], end: [calcs.c12, calcs.c22], color: red}
        - Arrow: {begin: [0, 0], end: [params.px, params.py], color: blue}
        - Arrow: {begin: [0, 0], end: [params.qx, params.qy], color: orange}
        - Point: {coordinates: [params.px, params.py], color: blue, drag: [{horizontal: px}, {vertical: py}]}
        - Point: {coordinates: [params.qx, params.qy], color: orange, drag: [{horizontal: qx}, {vertical: qy}]}
```

::readout{label="AB₁₁" value="c11" digits=1}
::readout{label="AB₁₂" value="c12" digits=1}
::readout{label="AB₂₁" value="c21" digits=1}
::readout{label="AB₂₂" value="c22" digits=1}
::readout{label="BA₁₁" value="d11" digits=1}
::readout{label="BA₁₂" value="d12" digits=1}
::readout{label="BA₂₁" value="d21" digits=1}
::readout{label="BA₂₂" value="d22" digits=1}
:::

:::example{title="Multiply $A$ (rows 1, 2 and 3, 4) by $B$ (rows 5, 6 and 7, 8)"}
$$
A = \begin{pmatrix}1 & 2\\ 3 & 4\end{pmatrix},\quad B = \begin{pmatrix}5 & 6\\ 7 & 8\end{pmatrix}
$$

Take each row of $A$ against each column of $B$:

$$
AB = \begin{pmatrix}1\cdot5+2\cdot7 & 1\cdot6+2\cdot8\\ 3\cdot5+4\cdot7 & 3\cdot6+4\cdot8\end{pmatrix}
= \begin{pmatrix}19 & 22\\ 43 & 50\end{pmatrix}
$$
:::

::::practice{type=choice}
$A$ is $2\times3$ and $B$ is $3\times4$. What is the shape of $AB$?

- [ ] $3\times3$
- [x] $2\times4$
- [ ] $4\times2$
- [ ] $AB$ is undefined

:::hint
The inner sizes must match. The outer sizes remain.
:::
::::

::::practice{type=numeric answer=17}
Find the entry in row 1, column 2 of $AB$.

$$
A = \begin{pmatrix}3 & -1\\ 2 & 4\end{pmatrix},\quad B = \begin{pmatrix}2 & 5\\ 1 & -2\end{pmatrix}
$$

:::hint
Use row 1 of $A$ and column 2 of $B$.
:::
::::

::::practice{type=choice}
What is $\begin{pmatrix}2 & 0\\ 1 & 3\end{pmatrix}\begin{pmatrix}1 & 4\\ 2 & 1\end{pmatrix}$?

- [ ] $\begin{pmatrix}2 & 0\\ 2 & 3\end{pmatrix}$
- [ ] $\begin{pmatrix}6 & 12\\ 5 & 3\end{pmatrix}$
- [x] $\begin{pmatrix}2 & 8\\ 7 & 7\end{pmatrix}$
- [ ] $\begin{pmatrix}3 & 4\\ 3 & 4\end{pmatrix}$

:::hint
Do not multiply entry by entry. Each result entry is a row times a column.
:::
::::

:::further
- [3Blue1Brown: Matrix multiplication as composition](https://www.3blue1brown.com/lessons/matrix-multiplication) Why the order is right to left.
- [3Blue1Brown: Linear transformations and matrices](https://www.3blue1brown.com/lessons/linear-transformations) What the columns of a matrix mean.
:::
