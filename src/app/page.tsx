import { Contact } from "@/components/Contact";
import { Lift } from "@/components/Lift";
import { AllDeals } from "@/components/sheet/AllDeals";
import { DealProvider } from "@/components/sheet/deal";
import { Fit } from "@/components/sheet/Fit";
import { Bottom, Builder, Does, How, Problem, Questions } from "@/components/sheet/Parts";
import { Sheet, Top } from "@/components/sheet/Sheet";
import "./sheet.css";

/* The whole page is one sheet. The deal at the top is the same deal in the list of all deals. */
export default function Home() {
  return (
    <div className="sheet-page white-run">
      <Lift />
      <div className="sh">
        <Top />
        <main>
          <DealProvider>
            <Sheet />
            <Problem />
            <AllDeals />
          </DealProvider>
          <Does />
          <How />
          <Fit />
          <Builder />
          <Questions />
          <Contact />
        </main>
        <Bottom />
      </div>
    </div>
  );
}
