import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    primary: {
      main: '#4f46e5', // indigo
    },
    secondary: {
      main: '#14b8a6', // teal
    },
    background: {
      default: '#f9fafb',
    },
  },
  shape: {
    borderRadius: 10,
  },
});

export default theme;