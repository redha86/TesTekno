function findExpression(nums, target) {
  function helper(start, end) {
    let results = [];

    if (start === end) {
      return [nums[start].toString()];
    }

    for (let i = start; i < end; i++) {
      let leftParts = helper(start, i);
      let rightParts = helper(i + 1, end);

      for (let left of leftParts) {
        for (let right of rightParts) {
          results.push(`(${left}+${right})`);
          results.push(`(${left}-${right})`);
          results.push(`(${left}*${right})`);
        }
      }
    }
    return results;
  }

  let expressions = helper(0, nums.length - 1);

  for (let expr of expressions) {
    try {
      if (eval(expr) === target) {
        return `${expr} = ${target}`;
      }
    } catch (e) {
      continue;
    }
  }

  return `❌ Tidak ada ekspresi yang cocok untuk target ${target}`;
}

console.log(findExpression([1, 4, 5, 6], 16)); 
console.log(findExpression([1, 4, 5, 6], 18)); 
console.log(findExpression([1, 4, 5, 6], 50)); 
