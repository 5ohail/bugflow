const getRandomColor = () => {
  // Generates a random 6-digit hex code
  const letters = '0123456789ABCDEF';
  let color = '#';
  for (let i = 0; i < 6; i++) {
    color += letters[Math.floor(Math.random() * 16)];
  }
  return {
    backgroundColor: color,
    color: '#ffffff', // Initial letter color
    textShadow: '0px 1px 2px rgba(0,0,0,0.2)' // Helps readability on lighter random colors
  };
};
export default getRandomColor