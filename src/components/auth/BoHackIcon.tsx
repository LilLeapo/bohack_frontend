import SvgIcon from '@mui/material/SvgIcon';

export function BoHackIcon() {
  return (
    <SvgIcon sx={{ height: 40, width: 120, fontSize: '2rem' }}>
      <svg viewBox="0 0 120 40" fill="none" xmlns="http://www.w3.org/2000/svg">
        <text
          x="10"
          y="28"
          fontFamily="Arial, sans-serif"
          fontSize="24"
          fontWeight="bold"
          fill="#4876EF"
        >
          BoHack
        </text>
        <text
          x="10"
          y="36"
          fontFamily="Arial, sans-serif"
          fontSize="8"
          fill="#00D3AB"
        >
          2025
        </text>
      </svg>
    </SvgIcon>
  );
}
