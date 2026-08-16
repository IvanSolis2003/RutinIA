import Image from "next/image";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";

const INICIAL_POR_GRUPO: Record<string, string> = {
  pecho: "PE",
  espalda: "ES",
  pierna: "PI",
  hombro: "HO",
  brazo: "BR",
  core: "CO",
};

type Props = {
  url: string | null;
  nombre: string;
  grupo: string;
  lado?: number;
};

export default function MiniaturaEjercicio({ url, nombre, grupo, lado = 52 }: Props) {
  return (
    <Box
      sx={{
        position: "relative",
        width: lado,
        height: lado,
        flex: "none",
        borderRadius: 2,
        overflow: "hidden",
        bgcolor: "background.default",
        border: "1px solid",
        borderColor: "divider",
        display: "grid",
        placeItems: "center",
      }}
    >
      {url ? (
        <Image
          src={url}
          alt={nombre}
          fill
          sizes={`${lado * 2}px`}
          style={{ objectFit: "cover" }}
        />
      ) : (
        <Typography
          variant="caption"
          sx={{ fontWeight: 700, color: "text.disabled", letterSpacing: "0.04em" }}
        >
          {INICIAL_POR_GRUPO[grupo] ?? "EJ"}
        </Typography>
      )}
    </Box>
  );
}
