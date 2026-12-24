import { Contact } from "@/components/Contact";
import { Lift } from "@/components/Lift";
import { Sheet } from "@/components/sheet/Sheet";
import "./sheet.css";

/* Only the opening and the booking form for now. The rest of the page follows once the opening is agreed. */
export default function Home() {
  return (
    <div className="sheet-page white-run">
      <Lift />
      <Sheet />
      <Contact />
    </div>
  );
}
