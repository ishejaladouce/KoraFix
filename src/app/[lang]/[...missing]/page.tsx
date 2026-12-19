import { notFound } from "next/navigation";

/** Every address that does not exist shows our "not found" page */
export default function MissingPage() {
  notFound();
}
