import Box from "@mui/material/Box";

type Props = { tipo: string };

export default function GuiaPostura({ tipo }: Props) {
  const esFrente = tipo === "frente";

  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        bgcolor: "background.default",
        borderRadius: 2,
        py: 2,
      }}
    >
      <svg width="96" height="150" viewBox="0 0 96 150" aria-hidden="true">
        <rect
          x="2"
          y="2"
          width="92"
          height="146"
          rx="8"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.2"
          strokeDasharray="5 5"
        />
        {esFrente ? (
          <g fill="none" stroke="currentColor" strokeOpacity="0.55" strokeWidth="3" strokeLinecap="round">
            <circle cx="48" cy="30" r="12" />
            <line x1="48" y1="42" x2="48" y2="88" />
            <line x1="48" y1="52" x2="24" y2="80" />
            <line x1="48" y1="52" x2="72" y2="80" />
            <line x1="48" y1="88" x2="34" y2="130" />
            <line x1="48" y1="88" x2="62" y2="130" />
          </g>
        ) : (
          <g fill="none" stroke="currentColor" strokeOpacity="0.55" strokeWidth="3" strokeLinecap="round">
            <circle cx="52" cy="30" r="12" />
            <line x1="50" y1="42" x2="48" y2="88" />
            <line x1="49" y1="54" x2="52" y2="82" />
            <line x1="48" y1="88" x2="46" y2="130" />
            <line x1="46" y1="130" x2="58" y2="130" />
          </g>
        )}
      </svg>
    </Box>
  );
}
