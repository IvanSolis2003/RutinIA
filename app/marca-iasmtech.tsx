import Image from "next/image";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import MuiLink from "@mui/material/Link";
import Typography from "@mui/material/Typography";

export default function MarcaIasmtech() {
  return (
    <Stack spacing={1.5} sx={{ alignItems: "center", pt: 2 }}>
      <Typography variant="caption" color="text.secondary">
        <MuiLink href="/terminos" color="inherit">
          Terminos
        </MuiLink>
        {" · "}
        <MuiLink href="/privacidad" color="inherit">
          Privacidad
        </MuiLink>
      </Typography>
      <Box
        component="a"
        href="https://iasmtech.com"
        target="_blank"
        rel="noopener noreferrer"
        sx={{
          display: "inline-flex",
          borderRadius: 2,
          overflow: "hidden",
          opacity: 0.85,
          transition: "opacity 120ms",
          "&:hover": { opacity: 1 },
        }}
      >
        <Image
          src="/logo-iasmtech.png"
          alt="iasmtech"
          width={640}
          height={280}
          style={{ width: 132, height: "auto", display: "block" }}
        />
      </Box>

      <Typography variant="caption" color="text.secondary">
        Desarrollado con{" "}
        <Box component="span" aria-label="amor" role="img" sx={{ color: "#E0245E" }}>
          ❤️
        </Box>{" "}
        por{" "}
        <MuiLink
          href="https://iasmtech.com"
          target="_blank"
          rel="noopener noreferrer"
          color="inherit"
        >
          iasmtech.com
        </MuiLink>
      </Typography>
    </Stack>
  );
}
