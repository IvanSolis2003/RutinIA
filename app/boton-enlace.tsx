"use client";

import Link from "next/link";
import Button from "@mui/material/Button";
import type { ButtonProps } from "@mui/material/Button";

type Props = Omit<ButtonProps, "href"> & { href: string };

export default function BotonEnlace({ href, ...resto }: Props) {
  return <Button component={Link} href={href} {...resto} />;
}
