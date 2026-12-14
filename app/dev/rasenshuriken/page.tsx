import { notFound } from "next/navigation";
import Preview from "./preview";

export default function RasenshurikenPage() {
  if (process.env.NODE_ENV !== "development") notFound();
  return <Preview />;
}
