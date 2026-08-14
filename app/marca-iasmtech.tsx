import Image from "next/image";
import Box from "@mui/material/Box";

export default function MarcaIasmtech() {
  return (
    <Box sx={{ display: "flex", justifyContent: "center", pt: 2 }}>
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
    </Box>
  );
}
