import type { ComponentProps } from "react";
import { getLocale } from "next-intl/server";
import { landingCopy } from "@/lib/landing-pages/copy/bundle";
import type { Market } from "@/lib/markets";
import { ReceiptArt } from "../ReceiptArt";
import { ClientListArt } from "./ClientListArt";
import { FacesArt } from "./FacesArt";
import { NotebookArt } from "./NotebookArt";
import { TerminalArt } from "./TerminalArt";
import { WhoSwitch } from "./WhoSwitch";

/**
 * The picture of "you don't know who comes back", in the receipt's slot: the receipt, or the candidate `?who=`
 * names. Takes the receipt's props (its `amount` is the total in the page's currency) plus the page's market.
 */
export async function WhoArt({ market, ...receipt }: Readonly<ComponentProps<typeof ReceiptArt> & { market: Market }>) {
  const { who } = landingCopy(await getLocale(), market).platform.PLATFORM.pain.art;

  return (
    <WhoSwitch
      candidates={{
        receipt: <ReceiptArt {...receipt} />,
        terminal: <TerminalArt {...who.terminal} amount={receipt.amount} />,
        list: <ClientListArt {...who.list} />,
        notebook: <NotebookArt {...who.notebook} />,
        faces: <FacesArt {...who.faces} />,
      }}
    />
  );
}
