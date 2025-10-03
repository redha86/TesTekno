function cariAngkaHilang(arr) {

  arr.sort((a, b) => a - b);

  for (let i = 0; i < arr.length - 1; i++) {

    if (arr[i + 1] !== arr[i] + 1) {
      return arr[i] + 1; 
    }
  }

  return null; 
}

console.log(cariAngkaHilang([3, 0, 2, 4])); 

console.log(cariAngkaHilang([3106, 3102, 3104, 3105, 3107])); 

